'use client';

import { 
  Satellite, 
  Settings, 
  Radio, 
  Activity, 
  Bell, 
  Search,
  Menu
} from 'lucide-react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function Header() {
  const { 
    timeline, 
    sidebarOpen, 
    setSidebarOpen,
    filter,
    updateFilter,
    alerts
  } = useOrbitalStore();

  const unreadAlerts = alerts.filter(a => !a.acknowledgedAt && !a.dismissedAt).length;

  return (
    <header className="h-14 bg-orbital-surface border-b border-orbital-border flex items-center px-4 gap-4">
      {/* Logo and Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-orbital-elevated rounded-md transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5 text-orbital-muted" />
        </button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orbital-primary to-orbital-accent rounded-lg flex items-center justify-center">
            <Satellite className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">OrbitalX</h1>
            <p className="text-[10px] text-orbital-muted -mt-1 tracking-wider">SATELLITE INTELLIGENCE</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md mx-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orbital-muted" />
          <input
            type="text"
            placeholder="Search satellites, NORAD ID, operator..."
            className="input-field pl-10 py-1.5 text-sm"
            value={filter.searchQuery || ''}
            onChange={(e) => updateFilter({ searchQuery: e.target.value })}
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-orbital-muted bg-orbital-bg px-1.5 py-0.5 rounded border border-orbital-border">
            /
          </kbd>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex items-center gap-4">
        {/* Live Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-orbital-elevated rounded-md">
          <div className={cn(
            "w-2 h-2 rounded-full",
            timeline.isPlaying ? "bg-orbital-success animate-pulse" : "bg-orbital-muted"
          )} />
          <span className="text-xs font-mono text-orbital-muted">
            {timeline.isPlaying ? 'LIVE' : 'PAUSED'}
          </span>
        </div>

        {/* Current Time */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-orbital-elevated rounded-md">
          <Radio className="w-4 h-4 text-orbital-accent" />
          <span className="text-xs font-mono">
            {formatDateTime(timeline.currentTime)}
          </span>
        </div>

        {/* Playback Speed */}
        {timeline.playbackSpeed !== 1 && (
          <div className="flex items-center gap-1 px-2 py-1 bg-orbital-warning/20 border border-orbital-warning/30 rounded">
            <Activity className="w-3 h-3 text-orbital-warning" />
            <span className="text-xs font-mono text-orbital-warning">
              {timeline.playbackSpeed}x
            </span>
          </div>
        )}

        {/* Alerts */}
        <button className="relative p-2 hover:bg-orbital-elevated rounded-md transition-colors">
          <Bell className="w-5 h-5 text-orbital-muted" />
          {unreadAlerts > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-orbital-danger rounded-full flex items-center justify-center text-[10px] font-bold">
              {unreadAlerts}
            </span>
          )}
        </button>

        {/* Settings */}
        <button className="p-2 hover:bg-orbital-elevated rounded-md transition-colors">
          <Settings className="w-5 h-5 text-orbital-muted" />
        </button>
      </div>
    </header>
  );
}
