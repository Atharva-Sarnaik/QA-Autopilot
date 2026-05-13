import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const runs = await prisma.run.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return NextResponse.json(runs);
  } catch (error: any) {
    console.error("FAILED TO FETCH RUNS:", error);
    return NextResponse.json({ error: 'Failed to fetch runs', details: error.message }, { status: 500 });
  }
}
