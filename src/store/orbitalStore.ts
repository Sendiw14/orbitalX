import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  Satellite,
  CollisionEvent,
  Anomaly,
  Alert,
  SatelliteCluster,
  MissionSummary,
  SystemStatus,
  TimelineState,
  ViewSettings,
  SelectionState,
  SatelliteFilter,
} from '@/types';
import {
  generateMockSatellites,
  generateMockCollisions,
  generateMockAnomalies,
  generateMockAlerts,
  generateMockClusters,
  generateMockMissionSummary,
  generateMockSystemStatus,
} from '@/lib/mockData';
import { propagatePosition } from '@/lib/orbital';

interface OrbitalState {
  // Data
  satellites: Satellite[];
  collisions: CollisionEvent[];
  anomalies: Anomaly[];
  alerts: Alert[];
  clusters: SatelliteCluster[];
  missionSummary: MissionSummary | null;
  systemStatus: SystemStatus | null;
  
  // Timeline
  timeline: TimelineState;
  
  // View
  viewSettings: ViewSettings;
  
  // Selection
  selection: SelectionState;
  
  // Filters
  filter: SatelliteFilter;
  
  // UI State
  isLoading: boolean;
  error: string | null;
  sidebarOpen: boolean;
  activePanel: 'satellites' | 'alerts' | 'analysis' | 'settings';
  
  // Actions
  initializeData: () => void;
  updateTime: (time: Date) => void;
  setPlaybackSpeed: (speed: number) => void;
  togglePlayback: () => void;
  setTimelineMode: (mode: TimelineState['mode']) => void;
  jumpToTime: (time: Date) => void;
  
  selectSatellite: (id: string) => void;
  deselectSatellite: (id: string) => void;
  clearSelection: () => void;
  setPrimarySatellite: (id: string | null) => void;
  toggleComparisonMode: () => void;
  
  updateViewSettings: (settings: Partial<ViewSettings>) => void;
  updateFilter: (filter: Partial<SatelliteFilter>) => void;
  
  acknowledgeAlert: (id: string) => void;
  dismissAlert: (id: string) => void;
  
  setSidebarOpen: (open: boolean) => void;
  setActivePanel: (panel: OrbitalState['activePanel']) => void;
  
  // Computed
  getFilteredSatellites: () => Satellite[];
  getActivAlerts: () => Alert[];
  getSatelliteById: (id: string) => Satellite | undefined;
}

const initialTimeline: TimelineState = {
  currentTime: new Date(),
  playbackSpeed: 1,
  isPlaying: true,
  startTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
  endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
  mode: 'realtime',
};

const initialViewSettings: ViewSettings = {
  visualization: '3d',
  showOrbits: true,
  showLabels: true,
  showTrails: true,
  showDebris: true,
  showGrid: false,
  showTerminator: true,
  showGroundStations: false,
  trailLength: 45,
  orbitPrediction: 90,
  cameraMode: 'free',
};

const initialSelection: SelectionState = {
  selectedSatellites: [],
  primarySatellite: null,
  comparisonMode: false,
  highlightedCluster: null,
};

const initialFilter: SatelliteFilter = {};

export const useOrbitalStore = create<OrbitalState>()(
  subscribeWithSelector((set, get) => ({
    // Initial Data
    satellites: [],
    collisions: [],
    anomalies: [],
    alerts: [],
    clusters: [],
    missionSummary: null,
    systemStatus: null,
    
    // Initial Timeline
    timeline: initialTimeline,
    
    // Initial View
    viewSettings: initialViewSettings,
    
    // Initial Selection
    selection: initialSelection,
    
    // Initial Filter
    filter: initialFilter,
    
    // Initial UI State
    isLoading: true,
    error: null,
    sidebarOpen: true,
    activePanel: 'satellites',
    
    // Actions
    initializeData: () => {
      try {
        const now = new Date();
        set({
          satellites: generateMockSatellites(now),
          collisions: generateMockCollisions(),
          anomalies: generateMockAnomalies(),
          alerts: generateMockAlerts(),
          clusters: generateMockClusters(),
          missionSummary: generateMockMissionSummary(),
          systemStatus: generateMockSystemStatus(),
          isLoading: false,
          error: null,
        });
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to initialize data',
          isLoading: false 
        });
      }
    },
    
    updateTime: (time: Date) => {
      const { satellites, timeline } = get();
      
      // Update satellite positions based on new time
      const updatedSatellites = satellites.map(sat => ({
        ...sat,
        position: propagatePosition(sat.tle, sat.orbitalElements, time),
        lastUpdate: time,
      }));
      
      set({
        satellites: updatedSatellites,
        timeline: { ...timeline, currentTime: time },
      });
    },
    
    setPlaybackSpeed: (speed: number) => {
      set(state => ({
        timeline: { ...state.timeline, playbackSpeed: speed },
      }));
    },
    
    togglePlayback: () => {
      set(state => ({
        timeline: { ...state.timeline, isPlaying: !state.timeline.isPlaying },
      }));
    },
    
    setTimelineMode: (mode: TimelineState['mode']) => {
      set(state => ({
        timeline: { ...state.timeline, mode },
      }));
    },
    
    jumpToTime: (time: Date) => {
      get().updateTime(time);
      set(state => ({
        timeline: { ...state.timeline, currentTime: time },
      }));
    },
    
    selectSatellite: (id: string) => {
      set(state => {
        const { selectedSatellites, comparisonMode } = state.selection;
        
        if (comparisonMode) {
          // In comparison mode, add to selection if not already selected
          if (!selectedSatellites.includes(id)) {
            return {
              selection: {
                ...state.selection,
                selectedSatellites: [...selectedSatellites, id],
                primarySatellite: state.selection.primarySatellite || id,
              },
            };
          }
        } else {
          // Single selection mode
          return {
            selection: {
              ...state.selection,
              selectedSatellites: [id],
              primarySatellite: id,
            },
          };
        }
        
        return state;
      });
    },
    
    deselectSatellite: (id: string) => {
      set(state => {
        const newSelected = state.selection.selectedSatellites.filter(s => s !== id);
        return {
          selection: {
            ...state.selection,
            selectedSatellites: newSelected,
            primarySatellite: state.selection.primarySatellite === id 
              ? (newSelected[0] || null) 
              : state.selection.primarySatellite,
          },
        };
      });
    },
    
    clearSelection: () => {
      set(state => ({
        selection: {
          ...state.selection,
          selectedSatellites: [],
          primarySatellite: null,
        },
      }));
    },
    
    setPrimarySatellite: (id: string | null) => {
      set(state => ({
        selection: { ...state.selection, primarySatellite: id },
      }));
    },
    
    toggleComparisonMode: () => {
      set(state => ({
        selection: { 
          ...state.selection, 
          comparisonMode: !state.selection.comparisonMode,
        },
      }));
    },
    
    updateViewSettings: (settings: Partial<ViewSettings>) => {
      set(state => ({
        viewSettings: { ...state.viewSettings, ...settings },
      }));
    },
    
    updateFilter: (filter: Partial<SatelliteFilter>) => {
      set(state => ({
        filter: { ...state.filter, ...filter },
      }));
    },
    
    acknowledgeAlert: (id: string) => {
      set(state => ({
        alerts: state.alerts.map(alert =>
          alert.id === id
            ? { ...alert, acknowledgedAt: new Date(), acknowledgedBy: 'operator' }
            : alert
        ),
      }));
    },
    
    dismissAlert: (id: string) => {
      set(state => ({
        alerts: state.alerts.map(alert =>
          alert.id === id
            ? { ...alert, dismissedAt: new Date(), dismissedBy: 'operator' }
            : alert
        ),
      }));
    },
    
    setSidebarOpen: (open: boolean) => {
      set({ sidebarOpen: open });
    },
    
    setActivePanel: (panel: OrbitalState['activePanel']) => {
      set({ activePanel: panel });
    },
    
    // Computed
    getFilteredSatellites: () => {
      const { satellites, filter, viewSettings } = get();
      
      return satellites.filter(sat => {
        // Filter by debris visibility
        if (!viewSettings.showDebris && (sat.type === 'debris' || sat.type === 'rocket_body')) {
          return false;
        }
        
        // Filter by type
        if (filter.types && filter.types.length > 0 && !filter.types.includes(sat.type)) {
          return false;
        }
        
        // Filter by status
        if (filter.statuses && filter.statuses.length > 0 && !filter.statuses.includes(sat.status)) {
          return false;
        }
        
        // Filter by altitude
        if (filter.altitudeRange) {
          const alt = sat.position.altitude;
          if (alt < filter.altitudeRange.min || alt > filter.altitudeRange.max) {
            return false;
          }
        }
        
        // Filter by inclination
        if (filter.inclinationRange) {
          const inc = sat.orbitalElements.inclination;
          if (inc < filter.inclinationRange.min || inc > filter.inclinationRange.max) {
            return false;
          }
        }
        
        // Filter by constellation
        if (filter.constellations && filter.constellations.length > 0) {
          if (!sat.constellation || !filter.constellations.includes(sat.constellation)) {
            return false;
          }
        }
        
        // Filter by search query
        if (filter.searchQuery) {
          const query = filter.searchQuery.toLowerCase();
          const matchesName = sat.name.toLowerCase().includes(query);
          const matchesNorad = sat.noradId.toLowerCase().includes(query);
          const matchesOperator = sat.operator?.toLowerCase().includes(query) || false;
          if (!matchesName && !matchesNorad && !matchesOperator) {
            return false;
          }
        }
        
        return true;
      });
    },
    
    getActivAlerts: () => {
      const { alerts } = get();
      return alerts.filter(alert => !alert.dismissedAt);
    },
    
    getSatelliteById: (id: string) => {
      return get().satellites.find(sat => sat.id === id);
    },
  }))
);
