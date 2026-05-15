import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { startSentinelEngine } from '@/lib/sentinel-engine';

// Start engine on first API hit
let engineStarted = false;

export async function GET() {
  if (!engineStarted) {
    startSentinelEngine();
    engineStarted = true;
  }

  try {
    const sentinelModel = (prisma as any).sentinel;
    if (!sentinelModel) {
       return NextResponse.json({ error: 'Sentinel service initializing...' }, { status: 503 });
    }

    const sentinels = await sentinelModel.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        runs: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    return NextResponse.json(sentinels);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch sentinels', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, targetUrl, goal, interval } = body;

    if (!name || !targetUrl || !goal) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const sentinelModel = (prisma as any).sentinel;
    if (!sentinelModel) {
       return NextResponse.json({ error: 'Sentinel service initializing...' }, { status: 503 });
    }

    const sentinel = await sentinelModel.create({
      data: {
        name,
        targetUrl,
        goal,
        interval: parseInt(interval) || 60,
        nextRunAt: new Date() // Run immediately
      }
    });

    return NextResponse.json(sentinel);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create sentinel', details: error.message }, { status: 500 });
  }
}
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    await (prisma as any).sentinel.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete sentinel', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, isActive } = body;

    const sentinelModel = (prisma as any).sentinel;
    if (!sentinelModel) {
       return NextResponse.json({ error: 'Sentinel service initializing...' }, { status: 503 });
    }

    const sentinel = await sentinelModel.update({
      where: { id },
      data: { isActive }
    });

    return NextResponse.json(sentinel);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update sentinel', details: error.message }, { status: 500 });
  }
}
