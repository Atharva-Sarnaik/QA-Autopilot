import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';

export async function launchAgentMission(params: {
  url: string;
  goal: string;
  runId?: string;
  sentinelId?: string;
}) {
  const { url, goal, sentinelId } = params;
  const runId = params.runId || uuidv4();
  
  const publicRunDir = path.join(process.cwd(), 'public', 'runs', runId);
  if (!fs.existsSync(publicRunDir)) {
    fs.mkdirSync(publicRunDir, { recursive: true });
  }

  // Ensure Run exists in DB
  const existingRun = await prisma.run.findUnique({ where: { id: runId } });
  if (!existingRun) {
    await prisma.run.create({
      data: {
        id: runId,
        targetUrl: url,
        goal: goal,
        status: 'running',
        sentinelId: sentinelId
      }
    });
  }

  const agentDir = path.resolve(process.cwd(), '../qa-agent');
  const pythonExe = path.join(agentDir, 'venv', 'Scripts', 'python.exe');
  const pythonCmd = fs.existsSync(pythonExe) ? pythonExe : 'python';

  const spawnArgs = [
    'agent.py',
    '--url', url,
    '--run_id', runId,
    '--goal', goal
  ];

  console.log(`🚀 [LAUNCHER] Spawning agent for ${runId}...`);
  
  const child = spawn(pythonCmd, spawnArgs, {
    cwd: agentDir,
    env: { ...process.env, PYTHONUNBUFFERED: '1' }
  });

  child.stdout.on('data', async (data) => {
    const rawOutput = data.toString();
    const lines = rawOutput.split('\n');

    for (const line of lines) {
      const cleanLine = line.trim();
      if (!cleanLine) continue;

      // 🚨 Aggressive Anomaly Detection
      const hasResourceError = 
        cleanLine.includes('404') || 
        cleanLine.includes('ERR_NAME_NOT_RESOLVED') ||
        cleanLine.includes('Failed to load resource');

      if (hasResourceError) {
        const errorDetail = cleanLine.startsWith('[log]') ? cleanLine.substring(5).trim() : cleanLine;
        
        const currentRun = await prisma.run.findUnique({ where: { id: runId } });
        // LOCKDOWN: If we haven't already generated the professional report, do it now
        if (!currentRun?.reason?.includes('SUGGESTED FIX')) {
          const professionalReport = `1. SUMMARY: Continuous observability has detected a critical resource loading failure on the target vector. This prevents the interface from rendering intended visual assets correctly.\n\n2. TECHNICAL CAUSE: ${errorDetail}\n\n3. SUGGESTED FIX: Verify the resource path in the codebase and ensure the asset exists on the production server. If this is a dynamic asset, check the API response for valid source URLs.`;
          
          await prisma.run.update({
            where: { id: runId },
            data: { 
              status: 'failed', 
              reason: professionalReport
            }
          });
        }
      }

      try {
        const parsed = JSON.parse(cleanLine);
        
        if (parsed.type === 'done' || parsed.category === 'done') {
           const currentRun = await prisma.run.findUnique({ where: { id: runId } });
           const summary = parsed.message || parsed.data?.reason || 'Mission Complete';
           
           // CRITICAL: If the mission is already flagged as FAILED by the Sentinel,
           // DO NOT let the AI's "success" message overwrite the technical failure report.
           if (currentRun?.status !== 'failed' && !currentRun?.reason?.includes('SUGGESTED FIX')) {
             await prisma.run.update({
              where: { id: runId },
              data: { reason: summary }
            });
           }
        }

        if (parsed.type === 'error' || parsed.type === 'bug') {
           const currentRun = await prisma.run.findUnique({ where: { id: runId } });
           // Only update if not already failed by technical sentinel
           if (currentRun?.status !== 'failed') {
             await prisma.run.update({
              where: { id: runId },
              data: { status: 'failed', reason: parsed.message || 'AI Detected Anomaly' }
            });
           }
        }

        if (parsed.type !== 'setup' && parsed.type !== 'heartbeat' && parsed.type !== 'final_result') {
          const logType = ['assertion', 'bug', 'decision', 'action', 'error', 'info', 'done'].includes(parsed.type) ? parsed.type : 'log';
          await prisma.logEntry.create({
            data: {
              runId: runId,
              type: logType as any,
              message: parsed.message || '',
              step: parsed.step || 0,
              screenshot: parsed.screenshot || null,
              data: parsed.data || null,
            }
          });
        }
      } catch (e) {}
    }
  });

  child.on('close', async (code) => {
    const finalRun = await prisma.run.findUnique({ where: { id: runId } });
    if (finalRun && finalRun.status === 'running') {
      const hasDetailedReport = finalRun.reason?.includes('SUGGESTED FIX');
      await prisma.run.update({
        where: { id: runId },
        data: { 
          status: hasDetailedReport ? 'failed' : (code === 0 ? 'success' : 'failed'),
          completedAt: new Date(),
          reason: hasDetailedReport ? finalRun.reason : (code === 0 ? 'Mission completed' : 'Unexpected termination')
        }
      });
    }
    console.log(`🏁 [LAUNCHER] Agent ${runId} finished with code ${code}`);
  });

  return runId;
}
