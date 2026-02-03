'use client';

import { Activity, Database, Clock, Wifi, WifiOff } from 'lucide-react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';

export function StatusBar() {
  const { systemStatus, satellites, timeline } = useOrbitalStore();

  if (!systemStatus) return null;

  return (
    <footer className="h-8 bg-orbital-surface border-t border-orbital-border flex items-center px-4 text-xs text-orbital-muted">
      {/* System Health */}
      <div className="flex items-center gap-2">
        <div className={cn(
          'w-2 h-2 rounded-full',
          systemStatus.overall === 'healthy' && 'bg-orbital-success',
          systemStatus.overall === 'degraded' && 'bg-orbital-warning',
          systemStatus.overall === 'unhealthy' && 'bg-orbital-danger'
        )} />
        <span className="uppercase tracking-wider">
          System {systemStatus.overall}
        </span>
      </div>

      <div className="h-4 w-px bg-orbital-border mx-4" />

      {/* Data Stats */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5" />
          <span>{satellites.length} satellites</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          <span>{systemStatus.dataLatency}ms latency</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>
            Uptime: {Math.floor(systemStatus.uptime / 86400)}d {Math.floor((systemStatus.uptime % 86400) / 3600)}h
          </span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Connection Status */}
      <div className="flex items-center gap-4">
        {/* Components Status */}
        <div className="flex items-center gap-1">
          {systemStatus.components.slice(0, 4).map(comp => (
            <div
              key={comp.name}
              title={`${comp.name}: ${comp.status}`}
              className={cn(
                'w-1.5 h-3 rounded-sm',
                comp.status === 'healthy' && 'bg-orbital-success',
                comp.status === 'degraded' && 'bg-orbital-warning',
                comp.status === 'unhealthy' && 'bg-orbital-danger'
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {timeline.mode === 'realtime' ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-orbital-success" />
              <span className="text-orbital-success">Connected</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline Mode</span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
