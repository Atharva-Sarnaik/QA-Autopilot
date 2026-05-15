import { launchAgentMission } from './agent-launcher';
import prismaClient from './prisma';

// Use a global variable to persist the engine across Next.js hot reloads in development
let sentinelInterval: NodeJS.Timeout | null = null;

export async function startSentinelEngine() {
  if (sentinelInterval) return;

  console.log("🚀 [SENTINEL] Starting Continuous Observability Engine...");

  sentinelInterval = setInterval(async () => {
    // Re-resolve prisma to avoid closure issues in dev mode
    const prisma = prismaClient;
    
    try {
      const now = new Date();
      
      if (!prisma || !(prisma as any).sentinel) {
        return;
      }

      const dueSentinels = await (prisma as any).sentinel.findMany({
        where: {
          isActive: true,
          OR: [
            { nextRunAt: null },
            { nextRunAt: { lte: now } }
          ]
        }
      });

      if (dueSentinels.length > 0) {
        for (const sentinel of dueSentinels) {
          await triggerSentinelMission(sentinel, prisma);
        }
      }
    } catch (error) {
      console.error("❌ [SENTINEL] Heartbeat Failure:", error);
    }
  }, 30000);
}

async function triggerSentinelMission(sentinel: any, prisma: any) {
  try {
    console.log(`🎯 [SENTINEL] Activating Agent: ${sentinel.name}`);

    const nextRun = new Date();
    nextRun.setMinutes(nextRun.getMinutes() + sentinel.interval);

    await prisma.sentinel.update({
      where: { id: sentinel.id },
      data: {
        lastRunAt: new Date(),
        nextRunAt: nextRun
      }
    });

    await launchAgentMission({
      url: sentinel.targetUrl,
      goal: sentinel.goal,
      sentinelId: sentinel.id
    });
    
    console.log(`✅ [SENTINEL] Mission live for ${sentinel.name}`);

  } catch (error) {
    console.error(`❌ [SENTINEL] Launch Failure for ${sentinel.id}:`, error);
  }
}
