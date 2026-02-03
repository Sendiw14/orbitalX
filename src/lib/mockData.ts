import type { 
  Satellite, 
  CollisionEvent, 
  Anomaly, 
  Alert, 
  SatelliteCluster,
  MissionSummary,
  BehavioralFingerprint,
  SystemStatus 
} from '@/types';
import { parseTLE, extractOrbitalElements, propagatePosition } from './orbital';
import { generateId } from './utils';

// Real TLE data for demonstration satellites (publicly available)
const TLE_DATA = [
  {
    name: 'ISS (ZARYA)',
    line1: '1 25544U 98067A   24001.50000000  .00016717  00000-0  10270-3 0  9025',
    line2: '2 25544  51.6400 247.4627 0006703 130.5360 325.0288 15.72125391999999',
    type: 'scientific' as const,
    operator: 'NASA/Roscosmos',
    mission: 'Human spaceflight',
  },
  {
    name: 'STARLINK-1007',
    line1: '1 44713U 19074A   24001.50000000  .00001234  00000-0  12345-4 0  9999',
    line2: '2 44713  53.0000 220.0000 0001234  90.0000 270.0000 15.06000000 50000',
    type: 'communication' as const,
    operator: 'SpaceX',
    constellation: 'Starlink',
  },
  {
    name: 'STARLINK-1234',
    line1: '1 45000U 20001A   24001.50000000  .00001100  00000-0  11000-4 0  9999',
    line2: '2 45000  53.0000 180.0000 0001100 120.0000 240.0000 15.06000000 40000',
    type: 'communication' as const,
    operator: 'SpaceX',
    constellation: 'Starlink',
  },
  {
    name: 'STARLINK-2345',
    line1: '1 46000U 20050A   24001.50000000  .00001050  00000-0  10500-4 0  9999',
    line2: '2 46000  53.0000 140.0000 0001050 150.0000 210.0000 15.06000000 30000',
    type: 'communication' as const,
    operator: 'SpaceX',
    constellation: 'Starlink',
  },
  {
    name: 'GPS IIR-11',
    line1: '1 28190U 04009A   24001.50000000  .00000010  00000-0  10000-4 0  9999',
    line2: '2 28190  55.0000 120.0000 0100000  45.0000 315.0000  2.00562000150000',
    type: 'navigation' as const,
    operator: 'USAF',
    constellation: 'GPS',
  },
  {
    name: 'GPS IIR-14',
    line1: '1 28474U 04045A   24001.50000000  .00000010  00000-0  10000-4 0  9999',
    line2: '2 28474  55.0000 180.0000 0100000  90.0000 270.0000  2.00562000140000',
    type: 'navigation' as const,
    operator: 'USAF',
    constellation: 'GPS',
  },
  {
    name: 'GOES-16',
    line1: '1 41866U 16071A   24001.50000000  .00000100  00000-0  10000-4 0  9999',
    line2: '2 41866   0.0300  75.2000 0001000 270.0000  90.0000  1.00270000 50000',
    type: 'weather' as const,
    operator: 'NOAA',
    mission: 'Weather monitoring',
  },
  {
    name: 'GOES-17',
    line1: '1 43226U 18022A   24001.50000000  .00000100  00000-0  10000-4 0  9999',
    line2: '2 43226   0.0200 137.2000 0001500 280.0000  80.0000  1.00270000 40000',
    type: 'weather' as const,
    operator: 'NOAA',
    mission: 'Weather monitoring',
  },
  {
    name: 'COSMOS 2251 DEB',
    line1: '1 34427U 09005CL  24001.50000000  .00000500  00000-0  50000-4 0  9999',
    line2: '2 34427  74.0000  50.0000 0500000 180.0000 180.0000 14.50000000100000',
    type: 'debris' as const,
  },
  {
    name: 'SL-4 R/B',
    line1: '1 12345U 80001A   24001.50000000  .00000200  00000-0  20000-4 0  9999',
    line2: '2 12345  65.0000 100.0000 0200000 200.0000 160.0000 14.20000000200000',
    type: 'rocket_body' as const,
  },
  {
    name: 'HUBBLE',
    line1: '1 20580U 90037B   24001.50000000  .00000800  00000-0  80000-4 0  9999',
    line2: '2 20580  28.4700 120.0000 0002800  90.0000 270.0000 15.08000000180000',
    type: 'scientific' as const,
    operator: 'NASA',
    mission: 'Space telescope',
  },
  {
    name: 'TERRA',
    line1: '1 25994U 99068A   24001.50000000  .00000050  00000-0  50000-5 0  9999',
    line2: '2 25994  98.2000 330.0000 0001200 100.0000 260.0000 14.57000000130000',
    type: 'scientific' as const,
    operator: 'NASA',
    mission: 'Earth observation',
  },
  {
    name: 'ONEWEB-0012',
    line1: '1 44057U 19010A   24001.50000000  .00000300  00000-0  30000-4 0  9999',
    line2: '2 44057  87.9000  20.0000 0001500  70.0000 290.0000 13.00000000 60000',
    type: 'communication' as const,
    operator: 'OneWeb',
    constellation: 'OneWeb',
  },
  {
    name: 'ONEWEB-0045',
    line1: '1 45100U 20008A   24001.50000000  .00000280  00000-0  28000-4 0  9999',
    line2: '2 45100  87.9000  80.0000 0001400  80.0000 280.0000 13.00000000 55000',
    type: 'communication' as const,
    operator: 'OneWeb',
    constellation: 'OneWeb',
  },
  {
    name: 'IRIDIUM 180',
    line1: '1 43922U 19002A   24001.50000000  .00000020  00000-0  20000-5 0  9999',
    line2: '2 43922  86.4000  60.0000 0002000 110.0000 250.0000 14.34000000 70000',
    type: 'communication' as const,
    operator: 'Iridium',
    constellation: 'Iridium-NEXT',
  },
];

// Generate satellite objects from TLE data
export function generateMockSatellites(time: Date): Satellite[] {
  return TLE_DATA.map((sat, index) => {
    const tle = parseTLE(sat.name, sat.line1, sat.line2);
    if (!tle) {
      throw new Error(`Failed to parse TLE for ${sat.name}`);
    }
    
    const orbitalElements = extractOrbitalElements(sat.line2);
    const position = propagatePosition(tle, orbitalElements, time);
    
    return {
      id: `sat-${index + 1}`,
      name: sat.name,
      noradId: tle.noradId,
      type: sat.type,
      status: sat.type === 'debris' || sat.type === 'rocket_body' ? 'inactive' : 'active',
      tle,
      position,
      orbitalElements,
      lastUpdate: time,
      operator: sat.operator,
      mission: sat.mission,
      constellation: sat.constellation,
    };
  });
}

// Generate mock collision events
export function generateMockCollisions(): CollisionEvent[] {
  const now = new Date();
  
  return [
    {
      id: 'col-1',
      primarySatellite: 'sat-2', // STARLINK-1007
      secondarySatellite: 'sat-9', // COSMOS 2251 DEB
      timeOfClosestApproach: new Date(now.getTime() + 4 * 60 * 60 * 1000), // 4 hours from now
      missDistance: 0.8,
      probability: 0.0015,
      relativeVelocity: 14.2,
      confidence: 0.87,
      status: 'elevated',
      riskLevel: 'high',
      lastUpdated: now,
      analysisSource: 'OrbitalX Conjunction Analysis',
    },
    {
      id: 'col-2',
      primarySatellite: 'sat-1', // ISS
      secondarySatellite: 'sat-10', // SL-4 R/B
      timeOfClosestApproach: new Date(now.getTime() + 18 * 60 * 60 * 1000), // 18 hours from now
      missDistance: 3.2,
      probability: 0.00008,
      relativeVelocity: 7.8,
      confidence: 0.92,
      status: 'monitoring',
      riskLevel: 'medium',
      lastUpdated: now,
      analysisSource: 'OrbitalX Conjunction Analysis',
    },
    {
      id: 'col-3',
      primarySatellite: 'sat-13', // ONEWEB-0012
      secondarySatellite: 'sat-14', // ONEWEB-0045
      timeOfClosestApproach: new Date(now.getTime() + 72 * 60 * 60 * 1000), // 72 hours from now
      missDistance: 12.5,
      probability: 0.000001,
      relativeVelocity: 0.2,
      confidence: 0.95,
      status: 'monitoring',
      riskLevel: 'low',
      lastUpdated: now,
      analysisSource: 'OrbitalX Conjunction Analysis',
    },
  ];
}

// Generate mock anomalies
export function generateMockAnomalies(): Anomaly[] {
  const now = new Date();
  
  return [
    {
      id: 'anom-1',
      satelliteId: 'sat-3', // STARLINK-1234
      type: 'unexpected_maneuver',
      severity: 'medium',
      detectedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      description: 'Unexpected delta-v detected. Possible station-keeping or collision avoidance maneuver.',
      expectedValue: 0,
      observedValue: 0.5,
      deviation: 100,
      confidence: 0.85,
      status: 'investigating',
    },
    {
      id: 'anom-2',
      satelliteId: 'sat-11', // HUBBLE
      type: 'altitude_deviation',
      severity: 'low',
      detectedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
      description: 'Altitude 0.3 km below predicted. Within normal atmospheric drag variance.',
      expectedValue: 540,
      observedValue: 539.7,
      deviation: 0.06,
      confidence: 0.92,
      status: 'active',
    },
    {
      id: 'anom-3',
      satelliteId: 'sat-7', // GOES-16
      type: 'orbital_drift',
      severity: 'low',
      detectedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      description: 'Slight eastward drift detected. Normal for GEO station-keeping cycle.',
      expectedValue: -75.2,
      observedValue: -75.18,
      deviation: 0.03,
      confidence: 0.88,
      status: 'resolved',
      resolvedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
      notes: 'Station-keeping maneuver confirmed',
    },
  ];
}

// Generate mock alerts
export function generateMockAlerts(): Alert[] {
  const now = new Date();
  
  return [
    {
      id: generateId(),
      type: 'collision_warning',
      severity: 'critical',
      title: 'Elevated Collision Risk',
      message: 'STARLINK-1007 conjunction with COSMOS 2251 DEB in T-4h. Miss distance: 0.8 km. Probability: 0.15%',
      source: 'Conjunction Analysis',
      relatedEntityId: 'col-1',
      relatedEntityType: 'collision',
      createdAt: new Date(now.getTime() - 30 * 60 * 1000),
    },
    {
      id: generateId(),
      type: 'anomaly_detected',
      severity: 'warning',
      title: 'Maneuver Detected',
      message: 'STARLINK-1234 performed unexpected maneuver. Delta-v: ~0.5 m/s',
      source: 'Anomaly Detection',
      relatedEntityId: 'anom-1',
      relatedEntityType: 'anomaly',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    },
    {
      id: generateId(),
      type: 'prediction_update',
      severity: 'info',
      title: 'Trajectory Update',
      message: 'ISS trajectory predictions updated with latest tracking data. Confidence: 94%',
      source: 'Prediction Engine',
      relatedEntityId: 'sat-1',
      relatedEntityType: 'satellite',
      createdAt: new Date(now.getTime() - 45 * 60 * 1000),
      acknowledgedAt: new Date(now.getTime() - 40 * 60 * 1000),
    },
    {
      id: generateId(),
      type: 'system_status',
      severity: 'info',
      title: 'Data Refresh Complete',
      message: 'TLE database synchronized. 15 satellites updated.',
      source: 'System',
      createdAt: new Date(now.getTime() - 10 * 60 * 1000),
      acknowledgedAt: new Date(now.getTime() - 5 * 60 * 1000),
    },
  ];
}

// Generate mock clusters
export function generateMockClusters(): SatelliteCluster[] {
  return [
    {
      id: 'cluster-1',
      name: 'Starlink Shell-1',
      satellites: ['sat-2', 'sat-3', 'sat-4'],
      centroid: { latitude: 45, longitude: -100, altitude: 550, velocity: 7.6, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      avgAltitude: 550,
      avgInclination: 53.0,
      similarity: 0.95,
      createdAt: new Date(),
      algorithm: 'k-means',
    },
    {
      id: 'cluster-2',
      name: 'GPS Constellation',
      satellites: ['sat-5', 'sat-6'],
      centroid: { latitude: 0, longitude: 0, altitude: 20200, velocity: 3.9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      avgAltitude: 20200,
      avgInclination: 55.0,
      similarity: 0.88,
      createdAt: new Date(),
      algorithm: 'k-means',
    },
    {
      id: 'cluster-3',
      name: 'OneWeb Planes',
      satellites: ['sat-13', 'sat-14'],
      centroid: { latitude: 60, longitude: 50, altitude: 1200, velocity: 7.3, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      avgAltitude: 1200,
      avgInclination: 87.9,
      similarity: 0.92,
      createdAt: new Date(),
      algorithm: 'k-means',
    },
  ];
}

// Generate mock mission summary
export function generateMockMissionSummary(): MissionSummary {
  const now = new Date();
  const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  return {
    id: 'summary-1',
    title: 'Daily Operations Summary',
    timeRange: {
      start: startTime,
      end: now,
    },
    generatedAt: now,
    summary: `Over the past 24 hours, OrbitalX monitored 15 active satellites across LEO, MEO, and GEO orbits. 
    
Key observations:
• 1 elevated collision warning detected between STARLINK-1007 and COSMOS 2251 debris
• 3 routine station-keeping maneuvers observed in the Starlink constellation
• ISS completed 16 orbits with nominal trajectory
• All GPS satellites maintaining healthy orbital parameters

The system processed 1,247 tracking updates with an average prediction confidence of 91.3%. One anomaly remains under investigation regarding an unexpected STARLINK-1234 maneuver.`,
    keyEvents: [
      {
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        type: 'collision_warning',
        description: 'Elevated collision risk detected for STARLINK-1007',
        significance: 'high',
        relatedEntities: ['sat-2', 'sat-9'],
      },
      {
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        type: 'maneuver',
        description: 'STARLINK-1234 executed unplanned maneuver',
        significance: 'medium',
        relatedEntities: ['sat-3'],
      },
      {
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000),
        type: 'station_keeping',
        description: 'GOES-16 completed routine station-keeping',
        significance: 'low',
        relatedEntities: ['sat-7'],
      },
    ],
    statistics: {
      totalSatellites: 15,
      activeAlerts: 2,
      collisionWarnings: 3,
      anomaliesDetected: 3,
      maneuversDetected: 4,
      avgPredictionConfidence: 0.913,
      dataQualityScore: 0.96,
    },
    confidence: 0.89,
    model: 'OrbitalX Summary Engine v1.0',
  };
}

// Generate mock behavioral fingerprint
export function generateMockFingerprint(satelliteId: string): BehavioralFingerprint {
  return {
    satelliteId,
    generatedAt: new Date(),
    maneuvering: {
      frequency: 2.3,
      avgDeltaV: 0.8,
      pattern: 'Regular station-keeping every 14 days',
    },
    stationKeeping: {
      box: { lat: 0.1, lon: 0.1, alt: 50 },
      precision: 0.05,
    },
    activity: {
      operationalHours: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
      pattern: 'Continuous operations',
    },
    confidence: 0.87,
    dataSpan: 365,
  };
}

// Generate mock system status
export function generateMockSystemStatus(): SystemStatus {
  return {
    overall: 'healthy',
    components: [
      { name: 'Tracking Engine', status: 'healthy', latency: 45 },
      { name: 'Prediction Service', status: 'healthy', latency: 120 },
      { name: 'Conjunction Analysis', status: 'healthy', latency: 250 },
      { name: 'Anomaly Detection', status: 'healthy', latency: 180 },
      { name: 'TLE Database', status: 'healthy', latency: 15 },
      { name: 'Cache Layer', status: 'healthy', latency: 5 },
    ],
    lastCheck: new Date(),
    uptime: 2592000, // 30 days
    dataLatency: 45,
  };
}
