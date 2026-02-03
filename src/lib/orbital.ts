import { EARTH, TIME } from './constants';
import type { SatellitePosition, OrbitalElements, TLEData } from '@/types';

// SGP4 propagation using satellite.js patterns
// This is a simplified implementation for demo purposes

export function parseTLE(name: string, line1: string, line2: string): TLEData | null {
  try {
    // Extract NORAD ID from line 1
    const noradId = line1.substring(2, 7).trim();
    
    // Extract epoch from line 1
    const epochYear = parseInt(line1.substring(18, 20));
    const epochDay = parseFloat(line1.substring(20, 32));
    
    // Convert epoch to Date
    const fullYear = epochYear < 57 ? 2000 + epochYear : 1900 + epochYear;
    const epoch = new Date(Date.UTC(fullYear, 0, 1));
    epoch.setTime(epoch.getTime() + (epochDay - 1) * TIME.SECONDS_PER_DAY * 1000);

    return {
      name: name.trim(),
      line1,
      line2,
      noradId,
      epoch,
    };
  } catch {
    return null;
  }
}

export function extractOrbitalElements(line2: string): OrbitalElements {
  const inclination = parseFloat(line2.substring(8, 16));
  const raan = parseFloat(line2.substring(17, 25));
  const eccentricity = parseFloat('0.' + line2.substring(26, 33));
  const argumentOfPerigee = parseFloat(line2.substring(34, 42));
  const meanAnomaly = parseFloat(line2.substring(43, 51));
  const meanMotion = parseFloat(line2.substring(52, 63));

  // Calculate derived elements
  const period = TIME.MINUTES_PER_DAY / meanMotion;
  const semiMajorAxis = Math.pow(
    (EARTH.MU * Math.pow(period * 60, 2)) / (4 * Math.PI * Math.PI),
    1 / 3
  );
  const apogee = semiMajorAxis * (1 + eccentricity) - EARTH.RADIUS_KM;
  const perigee = semiMajorAxis * (1 - eccentricity) - EARTH.RADIUS_KM;

  return {
    inclination,
    eccentricity,
    raan,
    argumentOfPerigee,
    meanAnomaly,
    meanMotion,
    period,
    semiMajorAxis,
    apogee,
    perigee,
  };
}

export function propagatePosition(
  tle: TLEData,
  orbitalElements: OrbitalElements,
  targetTime: Date
): SatellitePosition {
  // Simplified SGP4-like propagation for demonstration
  // In production, use satellite.js for accurate propagation
  
  const timeSinceEpoch = (targetTime.getTime() - tle.epoch.getTime()) / 1000; // seconds
  const meanMotionRadPerSec = (orbitalElements.meanMotion * 2 * Math.PI) / TIME.SECONDS_PER_DAY;
  
  // Current mean anomaly
  const M = (orbitalElements.meanAnomaly * Math.PI / 180) + meanMotionRadPerSec * timeSinceEpoch;
  
  // Solve Kepler's equation (simplified)
  let E = M;
  for (let i = 0; i < 10; i++) {
    E = M + orbitalElements.eccentricity * Math.sin(E);
  }
  
  // True anomaly
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const e = orbitalElements.eccentricity;
  const trueAnomaly = Math.atan2(
    Math.sqrt(1 - e * e) * sinE,
    cosE - e
  );
  
  // Distance from Earth center
  const a = orbitalElements.semiMajorAxis;
  const r = a * (1 - e * cosE);
  
  // Convert to ECI coordinates
  const incRad = orbitalElements.inclination * Math.PI / 180;
  const raanRad = orbitalElements.raan * Math.PI / 180;
  const argPRad = orbitalElements.argumentOfPerigee * Math.PI / 180;
  
  // Position in orbital plane
  const xOrbit = r * Math.cos(trueAnomaly);
  const yOrbit = r * Math.sin(trueAnomaly);
  
  // Rotation matrices
  const cosRaan = Math.cos(raanRad);
  const sinRaan = Math.sin(raanRad);
  const cosInc = Math.cos(incRad);
  const sinInc = Math.sin(incRad);
  const cosArgP = Math.cos(argPRad);
  const sinArgP = Math.sin(argPRad);
  
  // ECI coordinates
  const x = xOrbit * (cosRaan * cosArgP - sinRaan * sinArgP * cosInc) -
            yOrbit * (cosRaan * sinArgP + sinRaan * cosArgP * cosInc);
  const y = xOrbit * (sinRaan * cosArgP + cosRaan * sinArgP * cosInc) -
            yOrbit * (sinRaan * sinArgP - cosRaan * cosArgP * cosInc);
  const z = xOrbit * (sinArgP * sinInc) + yOrbit * (cosArgP * sinInc);
  
  // Velocity (simplified)
  const velocity = Math.sqrt(EARTH.MU * (2 / r - 1 / a));
  
  // Convert to lat/lon
  const gmst = getGMST(targetTime);
  const { latitude, longitude, altitude } = eciToGeodetic(x, y, z, gmst);
  
  return {
    x, y, z,
    vx: 0, vy: 0, vz: 0, // Simplified
    latitude,
    longitude,
    altitude,
    velocity,
  };
}

export function getGMST(date: Date): number {
  // Greenwich Mean Sidereal Time
  const jd = dateToJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;
  
  let gmst = 280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    T * T * T / 38710000.0;
  
  gmst = gmst % 360;
  if (gmst < 0) gmst += 360;
  
  return gmst * Math.PI / 180;
}

export function dateToJulianDate(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const hour = date.getUTCHours();
  const minute = date.getUTCMinutes();
  const second = date.getUTCSeconds();
  
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  
  let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y +
    Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  
  jd += (hour - 12) / 24 + minute / 1440 + second / 86400;
  
  return jd;
}

export function eciToGeodetic(
  x: number,
  y: number,
  z: number,
  gmst: number
): { latitude: number; longitude: number; altitude: number } {
  const theta = Math.atan2(y, x);
  let longitude = ((theta - gmst) * 180 / Math.PI) % 360;
  if (longitude > 180) longitude -= 360;
  if (longitude < -180) longitude += 360;
  
  const r = Math.sqrt(x * x + y * y);
  const latitude = Math.atan2(z, r) * 180 / Math.PI;
  const altitude = Math.sqrt(x * x + y * y + z * z) - EARTH.RADIUS_KM;
  
  return { latitude, longitude, altitude };
}

export function geodeticToECI(
  latitude: number,
  longitude: number,
  altitude: number,
  gmst: number
): { x: number; y: number; z: number } {
  const latRad = latitude * Math.PI / 180;
  const lonRad = longitude * Math.PI / 180;
  const r = EARTH.RADIUS_KM + altitude;
  
  const theta = lonRad + gmst;
  
  const x = r * Math.cos(latRad) * Math.cos(theta);
  const y = r * Math.cos(latRad) * Math.sin(theta);
  const z = r * Math.sin(latRad);
  
  return { x, y, z };
}

export function calculateOrbitPoints(
  orbitalElements: OrbitalElements,
  numPoints: number = 128
): Array<{ x: number; y: number; z: number }> {
  const points: Array<{ x: number; y: number; z: number }> = [];
  const a = orbitalElements.semiMajorAxis;
  const e = orbitalElements.eccentricity;
  const incRad = orbitalElements.inclination * Math.PI / 180;
  const raanRad = orbitalElements.raan * Math.PI / 180;
  const argPRad = orbitalElements.argumentOfPerigee * Math.PI / 180;
  
  for (let i = 0; i <= numPoints; i++) {
    const trueAnomaly = (2 * Math.PI * i) / numPoints;
    const r = a * (1 - e * e) / (1 + e * Math.cos(trueAnomaly));
    
    // Position in orbital plane
    const xOrbit = r * Math.cos(trueAnomaly);
    const yOrbit = r * Math.sin(trueAnomaly);
    
    // Rotation to ECI
    const cosRaan = Math.cos(raanRad);
    const sinRaan = Math.sin(raanRad);
    const cosInc = Math.cos(incRad);
    const sinInc = Math.sin(incRad);
    
    const x = xOrbit * (cosRaan * Math.cos(argPRad) - sinRaan * Math.sin(argPRad) * cosInc) -
              yOrbit * (cosRaan * Math.sin(argPRad) + sinRaan * Math.cos(argPRad) * cosInc);
    const y = xOrbit * (sinRaan * Math.cos(argPRad) + cosRaan * Math.sin(argPRad) * cosInc) -
              yOrbit * (sinRaan * Math.sin(argPRad) - cosRaan * Math.cos(argPRad) * cosInc);
    const z = xOrbit * (Math.sin(argPRad) * sinInc) + yOrbit * (Math.cos(argPRad) * sinInc);
    
    points.push({ x, y, z });
  }
  
  return points;
}

export function calculateDistance(
  pos1: SatellitePosition,
  pos2: SatellitePosition
): number {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  const dz = pos1.z - pos2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function calculateRelativeVelocity(
  pos1: SatellitePosition,
  pos2: SatellitePosition
): number {
  const dvx = pos1.vx - pos2.vx;
  const dvy = pos1.vy - pos2.vy;
  const dvz = pos1.vz - pos2.vz;
  return Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz);
}
