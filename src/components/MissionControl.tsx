'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Header } from './layout/Header';
import { Sidebar } from './layout/Sidebar';
import { MainVisualization } from './visualization/MainVisualization';
import { Timeline } from './timeline/Timeline';
import { AlertBar } from './alerts/AlertBar';
import { StatusBar } from './layout/StatusBar';
import { SatelliteDetail } from './panels/SatelliteDetail';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';

export function MissionControl() {
  const {
    isLoading,
    error,
    sidebarOpen,
    initializeData,
    timeline,
    updateTime,
    selection,
  } = useOrbitalStore();

  const animationRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  // Initialize data on mount
  useEffect(() => {
    initializeData();
  }, [initializeData]);

  // Animation loop for real-time updates
  const animate = useCallback(() => {
    const now = Date.now();
    const deltaMs = now - lastUpdateRef.current;
    lastUpdateRef.current = now;

    if (timeline.isPlaying) {
      const newTime = new Date(
        timeline.currentTime.getTime() + deltaMs * timeline.playbackSpeed
      );
      updateTime(newTime);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [timeline.isPlaying, timeline.playbackSpeed, timeline.currentTime, updateTime]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const { togglePlayback, clearSelection, updateViewSettings, viewSettings } = useOrbitalStore.getState();

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlayback();
          break;
        case 'Escape':
          clearSelection();
          break;
        case 'o':
        case 'O':
          updateViewSettings({ showOrbits: !viewSettings.showOrbits });
          break;
        case 'l':
        case 'L':
          updateViewSettings({ showLabels: !viewSettings.showLabels });
          break;
        case 'v':
        case 'V':
          updateViewSettings({ 
            visualization: viewSettings.visualization === '3d' ? '2d' : '3d' 
          });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-orbital-bg">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orbital-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-orbital-muted font-mono">Initializing OrbitalX...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-orbital-bg">
        <div className="text-center p-8 bg-orbital-surface border border-orbital-danger/50 rounded-lg max-w-md">
          <div className="text-orbital-danger text-4xl mb-4">⚠</div>
          <h2 className="text-xl font-semibold mb-2">System Error</h2>
          <p className="text-orbital-muted mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-orbital-bg text-white overflow-hidden">
      {/* Header */}
      <Header />

      {/* Alert Bar */}
      <AlertBar />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Visualization Area */}
        <main
          className={cn(
            'flex-1 flex flex-col relative transition-all duration-300',
            sidebarOpen ? 'ml-0' : 'ml-0'
          )}
        >
          {/* 3D/2D Visualization */}
          <div className="flex-1 relative">
            <MainVisualization />

            {/* Satellite Detail Panel (overlay) */}
            {selection.primarySatellite && (
              <div className="absolute top-4 right-4 w-96 z-10">
                <SatelliteDetail satelliteId={selection.primarySatellite} />
              </div>
            )}
          </div>

          {/* Timeline */}
          <Timeline />
        </main>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
