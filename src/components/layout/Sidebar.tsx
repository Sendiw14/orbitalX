'use client';

import { 
  Satellite, 
  AlertTriangle, 
  BarChart3, 
  Settings2,
  ChevronRight,
  Layers,
  Eye,
  EyeOff,
  Filter
} from 'lucide-react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';
import { SATELLITE_COLORS } from '@/lib/constants';
import type { Satellite as SatelliteType, ViewSettings } from '@/types';

export function Sidebar() {
  const {
    sidebarOpen,
    activePanel,
    setActivePanel,
    getFilteredSatellites,
    selection,
    selectSatellite,
    deselectSatellite,
    alerts,
    anomalies,
    collisions,
    viewSettings,
    updateViewSettings
  } = useOrbitalStore();

  const filteredSatellites = getFilteredSatellites();
  const activeAlerts = alerts.filter(a => !a.dismissedAt).length;
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && !a.dismissedAt).length;

  if (!sidebarOpen) return null;

  return (
    <aside className="w-80 bg-orbital-surface border-r border-orbital-border flex flex-col">
      {/* Panel Tabs */}
      <div className="flex border-b border-orbital-border">
        <PanelTab
          icon={Satellite}
          label="Satellites"
          active={activePanel === 'satellites'}
          onClick={() => setActivePanel('satellites')}
          badge={filteredSatellites.length}
        />
        <PanelTab
          icon={AlertTriangle}
          label="Alerts"
          active={activePanel === 'alerts'}
          onClick={() => setActivePanel('alerts')}
          badge={activeAlerts}
          badgeColor={criticalAlerts > 0 ? 'danger' : undefined}
        />
        <PanelTab
          icon={BarChart3}
          label="Analysis"
          active={activePanel === 'analysis'}
          onClick={() => setActivePanel('analysis')}
        />
        <PanelTab
          icon={Settings2}
          label="View"
          active={activePanel === 'settings'}
          onClick={() => setActivePanel('settings')}
        />
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-hidden">
        {activePanel === 'satellites' && (
          <SatellitePanel
            satellites={filteredSatellites}
            selection={selection}
            onSelect={selectSatellite}
            onDeselect={deselectSatellite}
          />
        )}
        {activePanel === 'alerts' && (
          <AlertsPanel alerts={alerts} anomalies={anomalies} collisions={collisions} />
        )}
        {activePanel === 'analysis' && <AnalysisPanel />}
        {activePanel === 'settings' && (
          <ViewSettingsPanel 
            settings={viewSettings} 
            onUpdate={updateViewSettings} 
          />
        )}
      </div>
    </aside>
  );
}

interface PanelTabProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
  badgeColor?: 'danger' | 'warning';
}

function PanelTab({ icon: Icon, label, active, onClick, badge, badgeColor }: PanelTabProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex-1 flex flex-col items-center gap-1 py-2 px-2 transition-colors relative',
        active 
          ? 'bg-orbital-elevated text-white border-b-2 border-orbital-primary' 
          : 'text-orbital-muted hover:bg-orbital-elevated/50'
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="text-[10px] uppercase tracking-wider">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className={cn(
          'absolute top-1 right-2 w-4 h-4 rounded-full text-[10px] flex items-center justify-center',
          badgeColor === 'danger' ? 'bg-orbital-danger' : 'bg-orbital-muted'
        )}>
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}

interface SatellitePanelProps {
  satellites: SatelliteType[];
  selection: { selectedSatellites: string[]; primarySatellite: string | null };
  onSelect: (id: string) => void;
  onDeselect: (id: string) => void;
}

function SatellitePanel({ satellites, selection, onSelect, onDeselect }: SatellitePanelProps) {
  // Group by type
  const grouped = satellites.reduce((acc, sat) => {
    if (!acc[sat.type]) acc[sat.type] = [];
    acc[sat.type].push(sat);
    return acc;
  }, {} as Record<string, SatelliteType[]>);

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-3 border-b border-orbital-border flex items-center justify-between">
        <span className="text-xs text-orbital-muted">
          {satellites.length} satellites
        </span>
        <button className="p-1 hover:bg-orbital-elevated rounded">
          <Filter className="w-4 h-4 text-orbital-muted" />
        </button>
      </div>

      {Object.entries(grouped).map(([type, sats]) => (
        <div key={type} className="border-b border-orbital-border">
          <div className="flex items-center gap-2 px-3 py-2 bg-orbital-elevated/30">
            <div 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: SATELLITE_COLORS[type] || '#6b7280' }}
            />
            <span className="text-xs font-medium uppercase tracking-wider text-orbital-muted">
              {type.replace('_', ' ')}
            </span>
            <span className="text-xs text-orbital-muted/50">({sats.length})</span>
          </div>
          
          {sats.map(sat => {
            const isSelected = selection.selectedSatellites.includes(sat.id);
            const isPrimary = selection.primarySatellite === sat.id;
            
            return (
              <button
                key={sat.id}
                onClick={() => isSelected ? onDeselect(sat.id) : onSelect(sat.id)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-left transition-colors',
                  isSelected
                    ? 'bg-orbital-primary/20 border-l-2 border-orbital-primary'
                    : 'hover:bg-orbital-elevated border-l-2 border-transparent'
                )}
              >
                <div className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  sat.status === 'active' ? 'bg-orbital-success' : 'bg-orbital-muted'
                )} />
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm truncate',
                    isPrimary && 'font-semibold text-orbital-primary'
                  )}>
                    {sat.name}
                  </p>
                  <p className="text-[10px] text-orbital-muted truncate">
                    {sat.noradId} • {sat.orbitalElements.apogee.toFixed(0)} km
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-orbital-muted opacity-50" />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface AlertsPanelProps {
  alerts: Array<{ 
    id: string; 
    severity: string; 
    title: string; 
    message: string;
    createdAt: Date;
    dismissedAt?: Date;
  }>;
  anomalies: Array<{ id: string; type: string; severity: string; satelliteId: string }>;
  collisions: Array<{ id: string; riskLevel: string; missDistance: number }>;
}

function AlertsPanel({ alerts, anomalies, collisions }: AlertsPanelProps) {
  const activeAlerts = alerts.filter(a => !a.dismissedAt);
  
  return (
    <div className="h-full overflow-y-auto">
      {/* Summary */}
      <div className="p-3 border-b border-orbital-border grid grid-cols-3 gap-2">
        <div className="text-center p-2 bg-orbital-elevated rounded">
          <p className="text-lg font-bold text-orbital-danger">
            {collisions.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').length}
          </p>
          <p className="text-[10px] text-orbital-muted">COLLISION RISKS</p>
        </div>
        <div className="text-center p-2 bg-orbital-elevated rounded">
          <p className="text-lg font-bold text-orbital-warning">
            {anomalies.filter(a => a.severity === 'high' || a.severity === 'medium').length}
          </p>
          <p className="text-[10px] text-orbital-muted">ANOMALIES</p>
        </div>
        <div className="text-center p-2 bg-orbital-elevated rounded">
          <p className="text-lg font-bold text-orbital-info">
            {activeAlerts.length}
          </p>
          <p className="text-[10px] text-orbital-muted">ACTIVE</p>
        </div>
      </div>

      {/* Alert List */}
      <div className="divide-y divide-orbital-border">
        {activeAlerts.map(alert => (
          <div 
            key={alert.id}
            className={cn(
              'p-3 border-l-2',
              alert.severity === 'critical' && 'border-orbital-danger bg-orbital-danger/5',
              alert.severity === 'warning' && 'border-orbital-warning bg-orbital-warning/5',
              alert.severity === 'info' && 'border-orbital-info'
            )}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className={cn(
                'w-4 h-4 mt-0.5 shrink-0',
                alert.severity === 'critical' && 'text-orbital-danger',
                alert.severity === 'warning' && 'text-orbital-warning',
                alert.severity === 'info' && 'text-orbital-info'
              )} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{alert.title}</p>
                <p className="text-xs text-orbital-muted mt-1 line-clamp-2">{alert.message}</p>
                <p className="text-[10px] text-orbital-muted/50 mt-1">
                  {new Date(alert.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalysisPanel() {
  const { missionSummary, clusters } = useOrbitalStore();
  
  return (
    <div className="h-full overflow-y-auto p-3 space-y-4">
      {/* Mission Summary */}
      {missionSummary && (
        <div className="panel p-3">
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-orbital-accent" />
            Daily Summary
          </h3>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-orbital-bg rounded">
                <p className="text-orbital-muted">Satellites</p>
                <p className="font-mono font-bold">{missionSummary.statistics.totalSatellites}</p>
              </div>
              <div className="p-2 bg-orbital-bg rounded">
                <p className="text-orbital-muted">Confidence</p>
                <p className="font-mono font-bold">{(missionSummary.statistics.avgPredictionConfidence * 100).toFixed(1)}%</p>
              </div>
            </div>
            <p className="text-xs text-orbital-muted line-clamp-4">
              {missionSummary.summary.split('\n')[0]}
            </p>
          </div>
        </div>
      )}

      {/* Clusters */}
      <div className="panel p-3">
        <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
          <Layers className="w-4 h-4 text-orbital-secondary" />
          Satellite Clusters
        </h3>
        <div className="space-y-2">
          {clusters.map(cluster => (
            <div key={cluster.id} className="p-2 bg-orbital-bg rounded">
              <p className="text-sm font-medium">{cluster.name}</p>
              <p className="text-[10px] text-orbital-muted">
                {cluster.satellites.length} satellites • {cluster.avgAltitude.toFixed(0)} km avg
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ViewSettingsPanelProps {
  settings: {
    visualization: '2d' | '3d';
    showOrbits: boolean;
    showLabels: boolean;
    showTrails: boolean;
    showDebris: boolean;
    showGrid: boolean;
    showTerminator: boolean;
  };
  onUpdate: (settings: Partial<ViewSettings>) => void;
}

function ViewSettingsPanel({ settings, onUpdate }: ViewSettingsPanelProps) {
  return (
    <div className="h-full overflow-y-auto p-3 space-y-4">
      {/* Visualization Mode */}
      <div className="panel p-3">
        <h3 className="text-sm font-semibold mb-3">Visualization</h3>
        <div className="flex gap-2">
          <button
            onClick={() => onUpdate({ visualization: '3d' })}
            className={cn(
              'flex-1 py-2 px-3 rounded text-sm transition-colors',
              settings.visualization === '3d'
                ? 'bg-orbital-primary text-white'
                : 'bg-orbital-bg text-orbital-muted hover:bg-orbital-elevated'
            )}
          >
            3D Globe
          </button>
          <button
            onClick={() => onUpdate({ visualization: '2d' })}
            className={cn(
              'flex-1 py-2 px-3 rounded text-sm transition-colors',
              settings.visualization === '2d'
                ? 'bg-orbital-primary text-white'
                : 'bg-orbital-bg text-orbital-muted hover:bg-orbital-elevated'
            )}
          >
            2D Map
          </button>
        </div>
      </div>

      {/* Display Options */}
      <div className="panel p-3">
        <h3 className="text-sm font-semibold mb-3">Display</h3>
        <div className="space-y-2">
          <ToggleOption
            label="Show Orbits"
            enabled={settings.showOrbits}
            onChange={(v) => onUpdate({ showOrbits: v })}
          />
          <ToggleOption
            label="Show Labels"
            enabled={settings.showLabels}
            onChange={(v) => onUpdate({ showLabels: v })}
          />
          <ToggleOption
            label="Show Trails"
            enabled={settings.showTrails}
            onChange={(v) => onUpdate({ showTrails: v })}
          />
          <ToggleOption
            label="Show Debris"
            enabled={settings.showDebris}
            onChange={(v) => onUpdate({ showDebris: v })}
          />
          <ToggleOption
            label="Show Grid"
            enabled={settings.showGrid}
            onChange={(v) => onUpdate({ showGrid: v })}
          />
          <ToggleOption
            label="Show Terminator"
            enabled={settings.showTerminator}
            onChange={(v) => onUpdate({ showTerminator: v })}
          />
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="panel p-3">
        <h3 className="text-sm font-semibold mb-3">Shortcuts</h3>
        <div className="space-y-1 text-xs">
          <ShortcutRow label="Play/Pause" shortcut="Space" />
          <ShortcutRow label="Toggle Orbits" shortcut="O" />
          <ShortcutRow label="Toggle Labels" shortcut="L" />
          <ShortcutRow label="Toggle View" shortcut="V" />
          <ShortcutRow label="Clear Selection" shortcut="Esc" />
        </div>
      </div>
    </div>
  );
}

function ToggleOption({ label, enabled, onChange }: { label: string; enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className="w-full flex items-center justify-between py-1.5 px-2 rounded hover:bg-orbital-elevated transition-colors"
    >
      <span className="text-sm">{label}</span>
      {enabled ? (
        <Eye className="w-4 h-4 text-orbital-success" />
      ) : (
        <EyeOff className="w-4 h-4 text-orbital-muted" />
      )}
    </button>
  );
}

function ShortcutRow({ label, shortcut }: { label: string; shortcut: string }) {
  return (
    <div className="flex items-center justify-between text-orbital-muted">
      <span>{label}</span>
      <kbd className="px-1.5 py-0.5 bg-orbital-bg border border-orbital-border rounded text-[10px] font-mono">
        {shortcut}
      </kbd>
    </div>
  );
}
