// Constants for orbital mechanics and visualization

// Earth parameters
export const EARTH = {
  RADIUS_KM: 6371,
  RADIUS_EQUATORIAL_KM: 6378.137,
  RADIUS_POLAR_KM: 6356.752,
  MASS_KG: 5.972e24,
  MU: 398600.4418, // km³/s² - Earth's gravitational parameter
  J2: 1.08263e-3, // Earth's oblateness factor
  ROTATION_PERIOD_SEC: 86164.0905, // Sidereal day
  CIRCUMFERENCE_KM: 40075,
};

// Orbital altitude classifications (km)
export const ORBIT_TYPES = {
  LEO: { min: 200, max: 2000, name: 'Low Earth Orbit', color: '#3b82f6' },
  MEO: { min: 2000, max: 35786, name: 'Medium Earth Orbit', color: '#8b5cf6' },
  GEO: { min: 35786, max: 35800, name: 'Geostationary Orbit', color: '#f59e0b' },
  HEO: { min: 35800, max: 400000, name: 'High Earth Orbit', color: '#ef4444' },
};

// Time constants
export const TIME = {
  SECONDS_PER_MINUTE: 60,
  SECONDS_PER_HOUR: 3600,
  SECONDS_PER_DAY: 86400,
  MINUTES_PER_DAY: 1440,
  JULIAN_CENTURY: 36525,
  J2000_EPOCH: new Date('2000-01-01T12:00:00Z'),
};

// Visualization defaults
export const VISUALIZATION = {
  DEFAULT_TRAIL_LENGTH_MIN: 45,
  DEFAULT_ORBIT_PREDICTION_MIN: 90,
  MAX_SATELLITES_RENDERED: 5000,
  EARTH_TEXTURE_RESOLUTION: 2048,
  ORBIT_SEGMENTS: 128,
  TRAIL_SEGMENTS: 100,
  CAMERA_MIN_DISTANCE: 8000,
  CAMERA_MAX_DISTANCE: 100000,
  CAMERA_DEFAULT_DISTANCE: 25000,
  FPS_TARGET: 60,
};

// Alert thresholds
export const ALERT_THRESHOLDS = {
  COLLISION_PROBABILITY_WARNING: 0.0001,  // 1 in 10,000
  COLLISION_PROBABILITY_CRITICAL: 0.001,  // 1 in 1,000
  MISS_DISTANCE_WARNING_KM: 5,
  MISS_DISTANCE_CRITICAL_KM: 1,
  ANOMALY_DEVIATION_WARNING: 0.1,         // 10%
  ANOMALY_DEVIATION_CRITICAL: 0.25,       // 25%
  DATA_STALENESS_WARNING_SEC: 3600,       // 1 hour
  DATA_STALENESS_CRITICAL_SEC: 86400,     // 24 hours
};

// Satellite type colors
export const SATELLITE_COLORS: Record<string, string> = {
  communication: '#3b82f6',
  navigation: '#22c55e',
  weather: '#06b6d4',
  scientific: '#8b5cf6',
  military: '#ef4444',
  debris: '#6b7280',
  rocket_body: '#f59e0b',
  unknown: '#9ca3af',
};

// Status colors
export const STATUS_COLORS: Record<string, string> = {
  active: '#22c55e',
  inactive: '#6b7280',
  decaying: '#f59e0b',
  maneuvering: '#3b82f6',
  unknown: '#9ca3af',
};

// Risk level colors
export const RISK_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#22c55e',
};

// Playback speeds
export const PLAYBACK_SPEEDS = [
  { label: '0.1x', value: 0.1 },
  { label: '0.5x', value: 0.5 },
  { label: '1x', value: 1 },
  { label: '10x', value: 10 },
  { label: '60x', value: 60 },
  { label: '600x', value: 600 },
  { label: '3600x', value: 3600 },
];

// API endpoints (mock)
export const API_ENDPOINTS = {
  SATELLITES: '/api/satellites',
  SATELLITE_DETAIL: '/api/satellites/:id',
  PREDICTIONS: '/api/predictions',
  COLLISIONS: '/api/collisions',
  ANOMALIES: '/api/anomalies',
  ALERTS: '/api/alerts',
  SUMMARIES: '/api/summaries',
  SYSTEM_STATUS: '/api/status',
};

// Cache durations (ms)
export const CACHE_DURATION = {
  SATELLITE_LIST: 5 * 60 * 1000,      // 5 minutes
  SATELLITE_POSITION: 10 * 1000,       // 10 seconds
  PREDICTIONS: 15 * 60 * 1000,         // 15 minutes
  COLLISIONS: 5 * 60 * 1000,           // 5 minutes
  SYSTEM_STATUS: 30 * 1000,            // 30 seconds
};

// Notable constellations
export const CONSTELLATIONS = [
  { name: 'Starlink', operator: 'SpaceX', prefix: 'STARLINK' },
  { name: 'OneWeb', operator: 'OneWeb', prefix: 'ONEWEB' },
  { name: 'Iridium', operator: 'Iridium', prefix: 'IRIDIUM' },
  { name: 'GPS', operator: 'USAF', prefix: 'GPS' },
  { name: 'GLONASS', operator: 'Russia', prefix: 'COSMOS' },
  { name: 'Galileo', operator: 'ESA', prefix: 'GALILEO' },
  { name: 'Planet', operator: 'Planet Labs', prefix: 'FLOCK' },
];

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  PLAY_PAUSE: 'Space',
  RESET_TIME: 'R',
  TOGGLE_VIEW: 'V',
  TOGGLE_ORBITS: 'O',
  TOGGLE_LABELS: 'L',
  FOCUS_SELECTED: 'F',
  DESELECT: 'Escape',
  SEARCH: '/',
  HELP: '?',
};
