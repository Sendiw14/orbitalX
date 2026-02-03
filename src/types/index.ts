// Satellite Data Types
export interface TLEData {
  line1: string;
  line2: string;
  name: string;
  noradId: string;
  epoch: Date;
}

export interface SatellitePosition {
  latitude: number;
  longitude: number;
  altitude: number; // km
  velocity: number; // km/s
  x: number; // ECI coordinates
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface OrbitalElements {
  inclination: number;      // degrees
  eccentricity: number;
  raan: number;            // Right Ascension of Ascending Node (degrees)
  argumentOfPerigee: number; // degrees
  meanAnomaly: number;     // degrees
  meanMotion: number;      // revolutions per day
  period: number;          // minutes
  apogee: number;          // km
  perigee: number;         // km
  semiMajorAxis: number;   // km
}

export interface Satellite {
  id: string;
  name: string;
  noradId: string;
  type: SatelliteType;
  status: SatelliteStatus;
  tle: TLEData;
  position: SatellitePosition;
  orbitalElements: OrbitalElements;
  lastUpdate: Date;
  operator?: string;
  launchDate?: Date;
  mission?: string;
  constellation?: string;
}

export type SatelliteType = 
  | 'communication'
  | 'navigation'
  | 'weather'
  | 'scientific'
  | 'military'
  | 'debris'
  | 'rocket_body'
  | 'unknown';

export type SatelliteStatus = 
  | 'active'
  | 'inactive'
  | 'decaying'
  | 'maneuvering'
  | 'unknown';

// Prediction Types
export interface TrajectoryPrediction {
  satelliteId: string;
  predictions: PredictedPosition[];
  confidence: number;
  model: string;
  generatedAt: Date;
  validUntil: Date;
  assumptions: string[];
}

export interface PredictedPosition {
  timestamp: Date;
  position: SatellitePosition;
  uncertainty: PositionUncertainty;
}

export interface PositionUncertainty {
  radial: number;      // km
  alongTrack: number;  // km
  crossTrack: number;  // km
  probability: number; // 0-1
}

// Collision Analysis Types
export interface CollisionEvent {
  id: string;
  primarySatellite: string;
  secondarySatellite: string;
  timeOfClosestApproach: Date;
  missDistance: number;          // km
  probability: number;           // 0-1
  relativeVelocity: number;      // km/s
  confidence: number;            // 0-1
  status: CollisionEventStatus;
  riskLevel: RiskLevel;
  lastUpdated: Date;
  analysisSource: string;
}

export type CollisionEventStatus = 
  | 'monitoring'
  | 'elevated'
  | 'critical'
  | 'passed'
  | 'mitigated';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

// Anomaly Detection Types
export interface Anomaly {
  id: string;
  satelliteId: string;
  type: AnomalyType;
  severity: RiskLevel;
  detectedAt: Date;
  description: string;
  expectedValue: number;
  observedValue: number;
  deviation: number;           // percentage
  confidence: number;          // 0-1
  status: AnomalyStatus;
  resolvedAt?: Date;
  notes?: string;
}

export type AnomalyType = 
  | 'orbital_drift'
  | 'unexpected_maneuver'
  | 'attitude_change'
  | 'signal_loss'
  | 'velocity_change'
  | 'altitude_deviation'
  | 'debris_proximity'
  | 'unknown';

export type AnomalyStatus = 
  | 'active'
  | 'investigating'
  | 'resolved'
  | 'dismissed';

// Alert System Types
export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  source: string;
  relatedEntityId?: string;
  relatedEntityType?: 'satellite' | 'collision' | 'anomaly';
  createdAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  dismissedAt?: Date;
  dismissedBy?: string;
  data?: Record<string, unknown>;
}

export type AlertType = 
  | 'collision_warning'
  | 'anomaly_detected'
  | 'maneuver_detected'
  | 'data_quality'
  | 'system_status'
  | 'prediction_update';

export type AlertSeverity = 'info' | 'warning' | 'critical';

// Timeline Types
export interface TimelineState {
  currentTime: Date;
  playbackSpeed: number; // multiplier (1 = real-time, 60 = 1 min/sec, etc.)
  isPlaying: boolean;
  startTime: Date;
  endTime: Date;
  mode: TimelineMode;
}

export type TimelineMode = 'realtime' | 'historical' | 'prediction';

// Clustering Types
export interface SatelliteCluster {
  id: string;
  name: string;
  satellites: string[];
  centroid: SatellitePosition;
  avgAltitude: number;
  avgInclination: number;
  similarity: number;         // 0-1
  createdAt: Date;
  algorithm: string;
}

// Mission Summary Types
export interface MissionSummary {
  id: string;
  title: string;
  timeRange: {
    start: Date;
    end: Date;
  };
  generatedAt: Date;
  summary: string;
  keyEvents: SummaryEvent[];
  statistics: MissionStatistics;
  confidence: number;
  model: string;
}

export interface SummaryEvent {
  timestamp: Date;
  type: string;
  description: string;
  significance: RiskLevel;
  relatedEntities: string[];
}

export interface MissionStatistics {
  totalSatellites: number;
  activeAlerts: number;
  collisionWarnings: number;
  anomaliesDetected: number;
  maneuversDetected: number;
  avgPredictionConfidence: number;
  dataQualityScore: number;
}

// Behavioral Fingerprint Types
export interface BehavioralFingerprint {
  satelliteId: string;
  generatedAt: Date;
  maneuvering: {
    frequency: number;        // maneuvers per month
    avgDeltaV: number;        // m/s
    pattern: string;
  };
  stationKeeping: {
    box: { lat: number; lon: number; alt: number };
    precision: number;        // km
  };
  activity: {
    operationalHours: number[]; // hours of day (UTC)
    pattern: string;
  };
  confidence: number;
  dataSpan: number;           // days
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  meta: {
    timestamp: Date;
    source: string;
    requestId: string;
    cached: boolean;
    cacheExpiry?: Date;
  };
  errors?: ApiError[];
}

export interface ApiError {
  code: string;
  message: string;
  field?: string;
}

// System Status Types
export interface SystemStatus {
  overall: SystemHealth;
  components: ComponentStatus[];
  lastCheck: Date;
  uptime: number;             // seconds
  dataLatency: number;        // seconds
}

export interface ComponentStatus {
  name: string;
  status: SystemHealth;
  latency?: number;
  lastError?: string;
  lastErrorTime?: Date;
}

export type SystemHealth = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

// Filter Types
export interface SatelliteFilter {
  types?: SatelliteType[];
  statuses?: SatelliteStatus[];
  altitudeRange?: { min: number; max: number };
  inclinationRange?: { min: number; max: number };
  constellations?: string[];
  operators?: string[];
  searchQuery?: string;
}

// View Settings Types
export interface ViewSettings {
  visualization: '2d' | '3d';
  showOrbits: boolean;
  showLabels: boolean;
  showTrails: boolean;
  showDebris: boolean;
  showGrid: boolean;
  showTerminator: boolean;
  showGroundStations: boolean;
  trailLength: number;        // minutes
  orbitPrediction: number;    // minutes ahead
  cameraMode: CameraMode;
}

export type CameraMode = 'free' | 'follow' | 'earth-fixed' | 'inertial';

// Selection State
export interface SelectionState {
  selectedSatellites: string[];
  primarySatellite: string | null;
  comparisonMode: boolean;
  highlightedCluster: string | null;
}
