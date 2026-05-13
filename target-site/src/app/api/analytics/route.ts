
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Basic Counts
    const totalRuns = await prisma.run.count();
    const successRuns = await prisma.run.count({ where: { status: 'success' } });
    const failedRuns = await prisma.run.count({ where: { status: 'failed' } });
    const runningNow = await prisma.run.count({ where: { status: 'running' } });

    // 2. Average Steps (Approximated by counting 'action' logs)
    // We'll take the average of total 'action' type logs per run
    const totalActions = await prisma.logEntry.count({
      where: { type: 'action' }
    });
    const avgSteps = totalRuns > 0 ? (totalActions / totalRuns).toFixed(1) : 0;

    // 3. Most common failure reasons
    const failureReasons = await prisma.run.groupBy({
      by: ['reason'],
      where: { status: 'failed', NOT: { reason: null } },
      _count: { reason: true },
      orderBy: { _count: { reason: 'desc' } },
      take: 5
    });

    // 4. Daily Activity (Last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyActivityRaw = await prisma.run.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo }
      },
      select: {
        createdAt: true,
        status: true
      }
    });

    // Group by date and fill in missing days for the last 7 days
    const activityMap: Record<string, { success: number, failed: number }> = {};
    
    // Initialize last 7 days with zeros
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      activityMap[dateStr] = { success: 0, failed: 0 };
    }

    dailyActivityRaw.forEach(run => {
      const date = run.createdAt.toISOString().split('T')[0];
      if (activityMap[date]) {
        if (run.status === 'success') activityMap[date].success++;
        else if (run.status === 'failed') activityMap[date].failed++;
      }
    });

    const activity = Object.entries(activityMap).map(([date, counts]) => ({
      date,
      ...counts
    })).sort((a, b) => a.date.localeCompare(b.date));

    // 5. Recent Bug Reports Summary
    const recentBugs = await prisma.run.findMany({
      where: { NOT: { bugReport: null } },
      select: { bugReport: true, targetUrl: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    return NextResponse.json({
      summary: {
        total: totalRuns,
        success: successRuns,
        failed: failedRuns,
        running: runningNow,
        successRate: totalRuns > 0 ? ((successRuns / totalRuns) * 100).toFixed(1) : 0,
        avgSteps
      },
      failureReasons: failureReasons.map(r => ({ reason: r.reason, count: r._count.reason })),
      activity,
      recentBugs
    });

  } catch (error: any) {
    console.error("[API] ANALYTICS ERROR:", error);
    return NextResponse.json({ error: 'Failed to fetch analytics', details: error.message }, { status: 500 });
  }
}
