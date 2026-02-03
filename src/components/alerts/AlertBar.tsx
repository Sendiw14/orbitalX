'use client';

import { AlertTriangle, X, Check, ChevronRight } from 'lucide-react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';
import { formatTimeAgo } from '@/lib/utils';

export function AlertBar() {
  const { alerts, acknowledgeAlert, dismissAlert } = useOrbitalStore();
  
  // Get unacknowledged critical/warning alerts
  const activeAlerts = alerts
    .filter(a => !a.acknowledgedAt && !a.dismissedAt)
    .filter(a => a.severity === 'critical' || a.severity === 'warning')
    .slice(0, 3);

  if (activeAlerts.length === 0) return null;

  return (
    <div className="bg-orbital-surface border-b border-orbital-border">
      {activeAlerts.map(alert => (
        <div
          key={alert.id}
          className={cn(
            'flex items-center gap-3 px-4 py-2 border-l-4',
            alert.severity === 'critical' && 'border-orbital-danger bg-orbital-danger/10',
            alert.severity === 'warning' && 'border-orbital-warning bg-orbital-warning/10'
          )}
        >
          <AlertTriangle className={cn(
            'w-4 h-4 shrink-0',
            alert.severity === 'critical' && 'text-orbital-danger',
            alert.severity === 'warning' && 'text-orbital-warning'
          )} />
          
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium">{alert.title}</span>
            <span className="text-sm text-orbital-muted mx-2">—</span>
            <span className="text-sm text-orbital-muted truncate">{alert.message}</span>
          </div>

          <span className="text-xs text-orbital-muted shrink-0">
            {formatTimeAgo(new Date(alert.createdAt))}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => acknowledgeAlert(alert.id)}
              className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
              title="Acknowledge"
            >
              <Check className="w-4 h-4 text-orbital-success" />
            </button>
            <button
              onClick={() => dismissAlert(alert.id)}
              className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
              title="Dismiss"
            >
              <X className="w-4 h-4 text-orbital-muted" />
            </button>
            <button
              className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
              title="View Details"
            >
              <ChevronRight className="w-4 h-4 text-orbital-muted" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
