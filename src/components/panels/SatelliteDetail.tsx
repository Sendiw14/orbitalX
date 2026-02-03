'use client';

import { 
  X, 
  MapPin, 
  Navigation, 
  Activity, 
  Target,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useState } from 'react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';
import { 
  formatNumber, 
  formatDistance, 
  formatVelocity, 
  formatLatLon,
  formatDateTime,
  formatConfidence,
  getConfidenceLevel
} from '@/lib/utils';
import { SATELLITE_COLORS, STATUS_COLORS } from '@/lib/constants';

interface SatelliteDetailProps {
  satelliteId: string;
}

export function SatelliteDetail({ satelliteId }: SatelliteDetailProps) {
  const { getSatelliteById, clearSelection, anomalies, collisions } = useOrbitalStore();
  const [expanded, setExpanded] = useState(true);
  
  const satellite = getSatelliteById(satelliteId);
  
  if (!satellite) return null;

  const relatedAnomalies = anomalies.filter(a => a.satelliteId === satelliteId);
  const relatedCollisions = collisions.filter(
    c => c.primarySatellite === satelliteId || c.secondarySatellite === satelliteId
  );

  const color = SATELLITE_COLORS[satellite.type] || '#6b7280';
  const statusColor = STATUS_COLORS[satellite.status] || '#6b7280';

  return (
    <div className="panel bg-orbital-surface/95 backdrop-blur-md shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-orbital-border">
        <div className="flex items-center gap-3">
          <div 
            className="w-3 h-3 rounded-full ring-2 ring-offset-2 ring-offset-orbital-surface"
            style={{ backgroundColor: color }}
          />
          <div>
            <h3 className="font-semibold">{satellite.name}</h3>
            <p className="text-xs text-orbital-muted">
              NORAD {satellite.noradId} • {satellite.type.replace('_', ' ')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-orbital-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-orbital-muted" />
            )}
          </button>
          <button
            onClick={clearSelection}
            className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
          >
            <X className="w-4 h-4 text-orbital-muted" />
          </button>
        </div>
      </div>

      {expanded && (
        <>
          {/* Status */}
          <div className="p-4 border-b border-orbital-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: statusColor }}
                />
                <span className="text-sm capitalize">{satellite.status}</span>
              </div>
              <span className="text-xs text-orbital-muted">
                Updated {formatDateTime(satellite.lastUpdate)}
              </span>
            </div>
          </div>

          {/* Position Data */}
          <div className="p-4 border-b border-orbital-border space-y-3">
            <h4 className="text-xs font-semibold text-orbital-muted uppercase tracking-wider">
              Current Position
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              <DataItem
                icon={MapPin}
                label="Location"
                value={formatLatLon(satellite.position.latitude, satellite.position.longitude)}
                small
              />
              <DataItem
                icon={TrendingUp}
                label="Altitude"
                value={formatDistance(satellite.position.altitude)}
              />
              <DataItem
                icon={Navigation}
                label="Velocity"
                value={formatVelocity(satellite.position.velocity)}
              />
              <DataItem
                icon={Target}
                label="Period"
                value={`${formatNumber(satellite.orbitalElements.period, 1)} min`}
              />
            </div>
          </div>

          {/* Orbital Elements */}
          <div className="p-4 border-b border-orbital-border space-y-3">
            <h4 className="text-xs font-semibold text-orbital-muted uppercase tracking-wider">
              Orbital Parameters
            </h4>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-orbital-muted">Inclination</span>
                <span className="font-mono">{formatNumber(satellite.orbitalElements.inclination, 2)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orbital-muted">Eccentricity</span>
                <span className="font-mono">{satellite.orbitalElements.eccentricity.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orbital-muted">Apogee</span>
                <span className="font-mono">{formatNumber(satellite.orbitalElements.apogee, 1)} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orbital-muted">Perigee</span>
                <span className="font-mono">{formatNumber(satellite.orbitalElements.perigee, 1)} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orbital-muted">RAAN</span>
                <span className="font-mono">{formatNumber(satellite.orbitalElements.raan, 2)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orbital-muted">Arg. Perigee</span>
                <span className="font-mono">{formatNumber(satellite.orbitalElements.argumentOfPerigee, 2)}°</span>
              </div>
            </div>
          </div>

          {/* Metadata */}
          {(satellite.operator || satellite.mission || satellite.constellation) && (
            <div className="p-4 border-b border-orbital-border space-y-2">
              <h4 className="text-xs font-semibold text-orbital-muted uppercase tracking-wider">
                Mission Info
              </h4>
              
              {satellite.operator && (
                <div className="flex justify-between text-sm">
                  <span className="text-orbital-muted">Operator</span>
                  <span>{satellite.operator}</span>
                </div>
              )}
              {satellite.constellation && (
                <div className="flex justify-between text-sm">
                  <span className="text-orbital-muted">Constellation</span>
                  <span>{satellite.constellation}</span>
                </div>
              )}
              {satellite.mission && (
                <div className="flex justify-between text-sm">
                  <span className="text-orbital-muted">Mission</span>
                  <span>{satellite.mission}</span>
                </div>
              )}
            </div>
          )}

          {/* Warnings */}
          {(relatedAnomalies.length > 0 || relatedCollisions.length > 0) && (
            <div className="p-4 space-y-3">
              <h4 className="text-xs font-semibold text-orbital-muted uppercase tracking-wider">
                Active Warnings
              </h4>
              
              {relatedCollisions.map(col => (
                <div 
                  key={col.id}
                  className={cn(
                    'p-3 rounded-lg border-l-4',
                    col.riskLevel === 'critical' && 'bg-orbital-danger/10 border-orbital-danger',
                    col.riskLevel === 'high' && 'bg-orange-500/10 border-orange-500',
                    col.riskLevel === 'medium' && 'bg-orbital-warning/10 border-orbital-warning',
                    col.riskLevel === 'low' && 'bg-orbital-success/10 border-orbital-success'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className={cn(
                      'w-4 h-4',
                      col.riskLevel === 'critical' && 'text-orbital-danger',
                      col.riskLevel === 'high' && 'text-orange-500',
                      col.riskLevel === 'medium' && 'text-orbital-warning'
                    )} />
                    <span className="text-sm font-medium">Collision Warning</span>
                  </div>
                  <p className="text-xs text-orbital-muted">
                    Miss distance: {formatDistance(col.missDistance)} • 
                    Probability: {(col.probability * 100).toFixed(4)}%
                  </p>
                  <p className="text-xs text-orbital-muted mt-1">
                    TCA: {formatDateTime(new Date(col.timeOfClosestApproach))}
                  </p>
                </div>
              ))}

              {relatedAnomalies.filter(a => a.status === 'active' || a.status === 'investigating').map(anom => (
                <div 
                  key={anom.id}
                  className="p-3 rounded-lg bg-orbital-warning/10 border-l-4 border-orbital-warning"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="w-4 h-4 text-orbital-warning" />
                    <span className="text-sm font-medium capitalize">{anom.type.replace('_', ' ')}</span>
                  </div>
                  <p className="text-xs text-orbital-muted">{anom.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Prediction Confidence */}
          <div className="p-4 bg-orbital-bg/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-orbital-muted">Prediction Confidence</span>
              <span className="text-xs font-mono">{formatConfidence(0.92)}</span>
            </div>
            <div className="confidence-bar">
              <div 
                className={cn(
                  'confidence-fill',
                  getConfidenceLevel(0.92)
                )}
                style={{ width: '92%' }}
              />
            </div>
            <p className="text-[10px] text-orbital-muted mt-2">
              Based on TLE epoch {formatDateTime(satellite.tle.epoch)}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

interface DataItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  small?: boolean;
}

function DataItem({ icon: Icon, label, value, small }: DataItemProps) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 text-orbital-muted mt-0.5 shrink-0" />
      <div>
        <p className="text-[10px] text-orbital-muted uppercase tracking-wider">{label}</p>
        <p className={cn('font-mono', small ? 'text-xs' : 'text-sm')}>{value}</p>
      </div>
    </div>
  );
}
