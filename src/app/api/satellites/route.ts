import { NextResponse } from 'next/server';
import { generateMockSatellites } from '@/lib/mockData';

export async function GET() {
  const now = new Date();
  
  return NextResponse.json({
    data: {
      satellites: generateMockSatellites(now),
      timestamp: now.toISOString(),
    },
    meta: {
      count: 15,
      source: 'OrbitalX Mock Data',
      cached: false,
    }
  });
}
