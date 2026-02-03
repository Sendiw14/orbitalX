'use client';

import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  RotateCcw,
  Clock,
  Zap
} from 'lucide-react';
import { useOrbitalStore } from '@/store/orbitalStore';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/utils';
import { PLAYBACK_SPEEDS } from '@/lib/constants';

export function Timeline() {
  const { 
    timeline,
    togglePlayback,
    setPlaybackSpeed,
    setTimelineMode,
    jumpToTime
  } = useOrbitalStore();

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    const totalRange = timeline.endTime.getTime() - timeline.startTime.getTime();
    const newTime = new Date(timeline.startTime.getTime() + totalRange * value);
    jumpToTime(newTime);
  };

  const progress = 
    (timeline.currentTime.getTime() - timeline.startTime.getTime()) /
    (timeline.endTime.getTime() - timeline.startTime.getTime());

  const resetToNow = () => {
    const now = new Date();
    jumpToTime(now);
    setTimelineMode('realtime');
  };

  return (
    <div className="h-20 bg-orbital-surface border-t border-orbital-border px-4 py-2">
      {/* Time Display */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-orbital-accent" />
          <span className="font-mono text-sm">
            {formatDateTime(timeline.currentTime)}
          </span>
          <span className={cn(
            'text-xs px-2 py-0.5 rounded uppercase tracking-wider',
            timeline.mode === 'realtime' && 'bg-orbital-success/20 text-orbital-success',
            timeline.mode === 'historical' && 'bg-orbital-warning/20 text-orbital-warning',
            timeline.mode === 'prediction' && 'bg-orbital-info/20 text-orbital-info'
          )}>
            {timeline.mode}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Buttons */}
          <div className="flex bg-orbital-bg rounded-md p-0.5">
            <button
              onClick={() => setTimelineMode('historical')}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                timeline.mode === 'historical' 
                  ? 'bg-orbital-elevated text-white' 
                  : 'text-orbital-muted hover:text-white'
              )}
            >
              Past
            </button>
            <button
              onClick={() => setTimelineMode('realtime')}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                timeline.mode === 'realtime' 
                  ? 'bg-orbital-elevated text-white' 
                  : 'text-orbital-muted hover:text-white'
              )}
            >
              Live
            </button>
            <button
              onClick={() => setTimelineMode('prediction')}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                timeline.mode === 'prediction' 
                  ? 'bg-orbital-elevated text-white' 
                  : 'text-orbital-muted hover:text-white'
              )}
            >
              Future
            </button>
          </div>
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div className="flex items-center gap-3">
        {/* Playback Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => jumpToTime(new Date(timeline.currentTime.getTime() - 60 * 60 * 1000))}
            className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
            title="Back 1 hour"
          >
            <SkipBack className="w-4 h-4 text-orbital-muted" />
          </button>
          
          <button
            onClick={togglePlayback}
            className={cn(
              'p-2 rounded-full transition-colors',
              timeline.isPlaying 
                ? 'bg-orbital-primary hover:bg-blue-600' 
                : 'bg-orbital-elevated hover:bg-orbital-border'
            )}
            title={timeline.isPlaying ? 'Pause' : 'Play'}
          >
            {timeline.isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          
          <button
            onClick={() => jumpToTime(new Date(timeline.currentTime.getTime() + 60 * 60 * 1000))}
            className="p-1.5 hover:bg-orbital-elevated rounded transition-colors"
            title="Forward 1 hour"
          >
            <SkipForward className="w-4 h-4 text-orbital-muted" />
          </button>

          <button
            onClick={resetToNow}
            className="p-1.5 hover:bg-orbital-elevated rounded transition-colors ml-1"
            title="Reset to now"
          >
            <RotateCcw className="w-4 h-4 text-orbital-muted" />
          </button>
        </div>

        {/* Timeline Slider */}
        <div className="flex-1 relative">
          <div className="timeline-track h-2 relative">
            <div 
              className="timeline-progress absolute inset-y-0 left-0"
              style={{ width: `${Math.max(0, Math.min(100, progress * 100))}%` }}
            />
            <input
              type="range"
              min="0"
              max="1"
              step="0.001"
              value={Math.max(0, Math.min(1, progress))}
              onChange={handleSliderChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          
          {/* Time Labels */}
          <div className="flex justify-between mt-1 text-[10px] text-orbital-muted font-mono">
            <span>{formatDateTime(timeline.startTime).split(',')[0]}</span>
            <span>{formatDateTime(timeline.endTime).split(',')[0]}</span>
          </div>
        </div>

        {/* Speed Control */}
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-orbital-muted" />
          <select
            value={timeline.playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            className="bg-orbital-bg border border-orbital-border rounded px-2 py-1 text-xs font-mono focus:outline-none focus:border-orbital-primary"
          >
            {PLAYBACK_SPEEDS.map(speed => (
              <option key={speed.value} value={speed.value}>
                {speed.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
