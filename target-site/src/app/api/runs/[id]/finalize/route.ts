import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status, reason, bugReport } = await req.json();

    console.log(`[API] Finalizing mission ${id} with status ${status}`);

    const updatedRun = await prisma.run.update({
      where: { id },
      data: {
        status: status || 'failed',
        reason: reason || 'Completed',
        bugReport: bugReport || null,
        completedAt: new Date(),
      },
    });

    return NextResponse.json(updatedRun);
  } catch (error: any) {
    console.error("[API] FINALIZATION ERROR:", error);
    return NextResponse.json({ error: 'Failed to finalize run', details: error.message }, { status: 500 });
  }
}
