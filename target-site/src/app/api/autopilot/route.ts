import { NextRequest } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { url, goal, steps, mode } = await req.json();

    if (!url || (!goal && !steps)) {
      return new Response(JSON.stringify({ error: 'URL and Goal/Steps are required' }), { status: 400 });
    }

    const displayGoal = mode === 'workflow' ? `Workflow: ${steps.join(' → ')}` : goal;

    const runId = uuidv4();
    const publicRunDir = path.join(process.cwd(), 'public', 'runs', runId);
    
    // Ensure the runs directory exists
    if (!fs.existsSync(publicRunDir)) {
      fs.mkdirSync(publicRunDir, { recursive: true });
    }

    // Create the Run in the database
    try {
      console.log("Attempting to create run in DB...");
      await prisma.run.create({
          data: {
            id: runId,
            targetUrl: url,
            goal: displayGoal,
            status: 'running',
          }
      });
      console.log("Run created successfully in DB.");
    } catch (dbError: any) {
      console.error("CRITICAL DB ERROR during run creation:", dbError);
      return new Response(JSON.stringify({ error: 'Database error', details: dbError.message }), { status: 500 });
    }

    // Determine the path to the qa-agent directory
    const agentDir = path.resolve(process.cwd(), '../qa-agent');
    
    // Check if python executable exists in venv, fallback to global python
    const pythonExe = path.join(agentDir, 'venv', 'Scripts', 'python.exe');
    const pythonCmd = fs.existsSync(pythonExe) ? pythonExe : 'python';

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      start(controller) {
        const spawnArgs = [
          'agent.py',
          '--url', url,
          '--run_id', runId
        ];

        if (mode === 'workflow') {
          const b64Goals = Buffer.from(JSON.stringify(steps)).toString('base64');
          spawnArgs.push('--goals_b64', b64Goals);
        } else {
          spawnArgs.push('--goal', goal);
        }

        const child = spawn(pythonCmd, spawnArgs, {
          cwd: agentDir,
          env: { ...process.env, PYTHONUNBUFFERED: '1' }
        });

        let finalStatus = 'running';
        let finalReason = 'Process terminated';
        let finalBugReport = null;

        // Send initial setup event
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'setup', runId })}\n\n`));
               let buffer = '';
        let isFinalized = false;
        const pendingLogs: Set<Promise<any>> = new Set();

        child.stdout.on('data', (data) => {
          buffer += data.toString('utf-8');
          // Handle both \n and \r\n line endings
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (line) {
              try {
                const parsed = JSON.parse(line);
                // Send re-serialized clean JSON to frontend
                controller.enqueue(encoder.encode(`data: ${JSON.stringify(parsed)}\n\n`));

                // Save to database
                if (parsed.type !== 'final_result' && parsed.type !== 'setup' && parsed.type !== 'heartbeat') {
                  const logType = ['assertion', 'bug', 'decision', 'action', 'error', 'info', 'done'].includes(parsed.type) ? parsed.type : 'log';
                  
                  const p = prisma.logEntry.create({
                    data: {
                      runId: runId,
                      type: logType as any,
                      category: parsed.category || parsed.type || 'info',
                      message: parsed.message || '',
                      step: parsed.step || 0,
                      screenshot: parsed.screenshot || null,
                      data: parsed.data || null,
                    }
                  }).catch(e => console.error("[DB ERROR] Log creation failed:", e.message))
                    .finally(() => pendingLogs.delete(p));
                  
                  pendingLogs.add(p);

                  if (parsed.type === 'bug' || (parsed.type === 'assertion' && parsed.data?.assertion_passed === false)) {
                    const up = prisma.run.update({
                      where: { id: runId },
                      data: { status: 'failed', reason: 'Assertion failed / Bug found' }
                    }).catch(e => console.error("[DB ERROR] Status update failed:", e.message))
                      .finally(() => pendingLogs.delete(up));
                    pendingLogs.add(up);
                  }
                }
                
                if (parsed.type === 'done' || parsed.category === 'done' || parsed.message === 'Workflow Complete') {
                  const data = parsed.data || {};
                  isFinalized = true;
                  finalStatus = (data.success === true || parsed.status === 'success' || (parsed.message === 'Workflow Complete' && !parsed.error)) ? 'success' : 'failed';
                  finalReason = data.reason || parsed.reason || 'Mission completed successfully';
                  if (data.bug_report) finalBugReport = data.bug_report;
                } else if (parsed.type === 'bug_report') {
                  finalBugReport = parsed.message;
                }
              } catch (e) {
                // For non-JSON lines, still send trimmed version
                const cleanMsg = line.trim();
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'log', message: cleanMsg })}\n\n`));
                const rp = prisma.logEntry.create({
                  data: {
                    runId: runId,
                    type: 'raw',
                    message: cleanMsg,
                  }
                }).catch(() => {})
                  .finally(() => pendingLogs.delete(rp));
                pendingLogs.add(rp);
              }
            }
          }
        });

        child.stderr.on('data', (data) => {
          const msg = data.toString('utf-8').trim();
          if (msg) {
            console.error(`[AGENT STDERR] ${msg}`);
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error_log', message: msg })}\n\n`));
            
            // Persist stderr to DB as error logs
            const ep = prisma.logEntry.create({
                data: {
                  runId: runId,
                  type: 'error',
                  category: 'error',
                  message: `[STDERR] ${msg}`,
                }
              }).catch(() => {})
                .finally(() => pendingLogs.delete(ep));
            pendingLogs.add(ep);
          }
        });

        child.on('close', async (code) => {
          console.log(`[SERVER] Agent process for ${runId} exiting...`);
          
          // Wait for all pending database operations to finish
          if (pendingLogs.size > 0) {
            console.log(`[SERVER] Waiting for ${pendingLogs.size} logs to persist...`);
            await Promise.all(Array.from(pendingLogs));
          }
          
          // FINAL PERSISTENCE
          try {
            const currentRun = await prisma.run.findUnique({ where: { id: runId } });
            
            if (!currentRun || (currentRun.status !== 'success' && currentRun.status !== 'failed')) {
              const statusToSet = isFinalized ? finalStatus : 'failed';
              const reasonToSet = isFinalized ? finalReason : (code === 0 ? 'Mission finished' : `Error code ${code}`);
              
              await prisma.run.update({
                where: { id: runId },
                data: { 
                  status: statusToSet, 
                  reason: reasonToSet,
                  bugReport: finalBugReport,
                  completedAt: new Date() 
                }
              });
            }
          } catch (dbErr: any) {
            console.error(`[SERVER] Finalization error:`, dbErr.message);
          } finally {
            controller.close();
            console.log(`[SERVER] Stream for ${runId} finalized.`);
          }
        });

        child.on('error', (err) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`));
          controller.close();
        });
        
        // Handle client disconnect
        req.signal.addEventListener('abort', () => {
          child.kill();
        });
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
