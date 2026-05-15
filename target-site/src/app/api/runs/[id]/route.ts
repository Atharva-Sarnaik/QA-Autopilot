
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const run = await prisma.run.findUnique({
      where: { id },
      include: {
        logs: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!run) {
      return NextResponse.json({ error: 'Run not found' }, { status: 404 });
    }

    return NextResponse.json(run);
  } catch (error: any) {
    console.error("[API] GET ERROR:", error);
    return NextResponse.json({ error: 'Failed to fetch run', details: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // First delete all logs associated with this run
    await prisma.logEntry.deleteMany({
      where: { runId: id }
    });

    // Then delete the run itself
    await prisma.run.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Run deleted successfully' });
  } catch (error: any) {
    console.error("[API] DELETE ERROR:", error);
    return NextResponse.json({ error: 'Failed to delete run', details: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status } = body;

    const updatedRun = await prisma.run.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json(updatedRun);
  } catch (error: any) {
    console.error("[API] PATCH ERROR:", error);
    return NextResponse.json({ error: 'Failed to update run', details: error.message }, { status: 500 });
  }
}
