'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useOrbitalStore } from '@/store/orbitalStore';
import { EARTH, SATELLITE_COLORS } from '@/lib/constants';
import { calculateOrbitPoints } from '@/lib/orbital';
import type { Satellite } from '@/types';

export function MainVisualization() {
  const { viewSettings } = useOrbitalStore();

  if (viewSettings.visualization === '2d') {
    return <Visualization2D />;
  }

  return <Visualization3D />;
}

function Visualization3D() {
  return (
    <div className="w-full h-full bg-orbital-bg">
      <Canvas
        camera={{ position: [0, 0, 25000], fov: 45, near: 100, far: 500000 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#0a0a0f']} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[50000, 30000, 50000]} intensity={1} />
        
        <Stars radius={200000} depth={100000} count={5000} factor={10} fade />
        
        <Earth />
        <SatelliteLayer />
        
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={8000}
          maxDistance={100000}
          zoomSpeed={0.5}
          rotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewSettings } = useOrbitalStore();

  useFrame(() => {
    if (meshRef.current) {
      // Slow rotation
      meshRef.current.rotation.y += 0.0001;
    }
  });

  return (
    <group>
      {/* Earth Sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[EARTH.RADIUS_KM, 64, 64]} />
        <meshStandardMaterial
          color="#1a4a7a"
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[EARTH.RADIUS_KM * 1.02, 64, 64]} />
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Grid Lines */}
      {viewSettings.showGrid && (
        <>
          {/* Latitude lines */}
          {[-60, -30, 0, 30, 60].map((lat) => (
            <LatitudeLine key={lat} latitude={lat} />
          ))}
          {/* Longitude lines */}
          {[0, 30, 60, 90, 120, 150, 180, -30, -60, -90, -120, -150].map((lon) => (
            <LongitudeLine key={lon} longitude={lon} />
          ))}
        </>
      )}
    </group>
  );
}

function LatitudeLine({ latitude }: { latitude: number }) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const latRad = (latitude * Math.PI) / 180;
    const r = EARTH.RADIUS_KM * Math.cos(latRad);
    const y = EARTH.RADIUS_KM * Math.sin(latRad);
    
    for (let i = 0; i <= 64; i++) {
      const lon = (i / 64) * 2 * Math.PI;
      pts.push(new THREE.Vector3(
        r * Math.cos(lon),
        y,
        r * Math.sin(lon)
      ));
    }
    return pts;
  }, [latitude]);

  return (
    <Line
      points={points}
      color="#2a2a3a"
      lineWidth={0.5}
      transparent
      opacity={0.5}
    />
  );
}

function LongitudeLine({ longitude }: { longitude: number }) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const lonRad = (longitude * Math.PI) / 180;
    
    for (let i = 0; i <= 64; i++) {
      const lat = ((i / 64) * Math.PI) - Math.PI / 2;
      const r = EARTH.RADIUS_KM * Math.cos(lat);
      pts.push(new THREE.Vector3(
        r * Math.cos(lonRad),
        EARTH.RADIUS_KM * Math.sin(lat),
        r * Math.sin(lonRad)
      ));
    }
    return pts;
  }, [longitude]);

  return (
    <Line
      points={points}
      color="#2a2a3a"
      lineWidth={0.5}
      transparent
      opacity={0.5}
    />
  );
}

function SatelliteLayer() {
  const { getFilteredSatellites, selection, viewSettings, selectSatellite } = useOrbitalStore();
  const satellites = getFilteredSatellites();

  return (
    <group>
      {satellites.map((sat) => (
        <SatelliteObject
          key={sat.id}
          satellite={sat}
          isSelected={selection.selectedSatellites.includes(sat.id)}
          isPrimary={selection.primarySatellite === sat.id}
          showOrbit={viewSettings.showOrbits}
          showLabel={viewSettings.showLabels}
          onClick={() => selectSatellite(sat.id)}
        />
      ))}
    </group>
  );
}

interface SatelliteObjectProps {
  satellite: Satellite;
  isSelected: boolean;
  isPrimary: boolean;
  showOrbit: boolean;
  showLabel: boolean;
  onClick: () => void;
}

function SatelliteObject({ 
  satellite, 
  isSelected, 
  isPrimary,
  showOrbit, 
  showLabel, 
  onClick 
}: SatelliteObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = SATELLITE_COLORS[satellite.type] || '#6b7280';
  
  // Convert satellite position (ECI) to Three.js coordinates
  const position = useMemo(() => {
    return new THREE.Vector3(
      satellite.position.x,
      satellite.position.z, // Swap Y and Z for Three.js coordinate system
      -satellite.position.y
    );
  }, [satellite.position]);

  // Calculate orbit path
  const orbitPoints = useMemo(() => {
    if (!showOrbit && !isSelected) return null;
    
    const points = calculateOrbitPoints(satellite.orbitalElements, 128);
    return points.map(p => new THREE.Vector3(p.x, p.z, -p.y));
  }, [satellite.orbitalElements, showOrbit, isSelected]);

  // Pulse animation for selected satellites
  useFrame((state) => {
    if (meshRef.current && isSelected) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
      meshRef.current.scale.setScalar(scale);
    }
  });

  const size = isPrimary ? 100 : isSelected ? 80 : satellite.type === 'debris' ? 30 : 50;

  return (
    <group position={position}>
      {/* Satellite Point */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Selection Ring */}
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[size * 1.5, size * 2, 32]} />
          <meshBasicMaterial 
            color={isPrimary ? '#3b82f6' : '#8b5cf6'} 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Label */}
      {showLabel && (
        <Html
          position={[size * 2, size * 2, 0]}
          style={{
            pointerEvents: 'none',
          }}
        >
          <div className={`
            px-2 py-1 rounded text-xs font-mono whitespace-nowrap
            ${isSelected ? 'bg-orbital-primary text-white' : 'bg-orbital-bg/80 text-orbital-muted'}
          `}>
            {satellite.name}
          </div>
        </Html>
      )}

      {/* Orbit Path */}
      {orbitPoints && (showOrbit || isSelected) && (
        <Line
          points={orbitPoints}
          color={isSelected ? '#3b82f6' : color}
          lineWidth={isSelected ? 2 : 1}
          transparent
          opacity={isSelected ? 0.8 : 0.3}
        />
      )}
    </group>
  );
}

// 2D Map Visualization
function Visualization2D() {
  const { getFilteredSatellites, selection, selectSatellite, viewSettings } = useOrbitalStore();
  const satellites = getFilteredSatellites();

  return (
    <div className="w-full h-full bg-orbital-bg relative overflow-hidden">
      {/* Simple 2D Map Background */}
      <div className="absolute inset-0 grid-overlay opacity-50" />
      
      {/* Map Container */}
      <svg 
        viewBox="-180 -90 360 180" 
        className="w-full h-full"
        style={{ transform: 'scaleY(-1)' }}
      >
        {/* Grid */}
        {viewSettings.showGrid && (
          <g className="stroke-orbital-border" strokeWidth="0.5" fill="none">
            {/* Latitude lines */}
            {[-60, -30, 0, 30, 60].map(lat => (
              <line key={lat} x1="-180" y1={lat} x2="180" y2={lat} />
            ))}
            {/* Longitude lines */}
            {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map(lon => (
              <line key={lon} x1={lon} y1="-90" x2={lon} y2="90" />
            ))}
          </g>
        )}

        {/* Equator */}
        <line 
          x1="-180" y1="0" x2="180" y2="0" 
          stroke="#3b82f6" 
          strokeWidth="0.3" 
          strokeDasharray="2 2"
        />

        {/* Satellites */}
        {satellites.map(sat => {
          const isSelected = selection.selectedSatellites.includes(sat.id);
          const isPrimary = selection.primarySatellite === sat.id;
          const color = SATELLITE_COLORS[sat.type] || '#6b7280';
          
          return (
            <g key={sat.id}>
              {/* Ground track point */}
              <circle
                cx={sat.position.longitude}
                cy={sat.position.latitude}
                r={isPrimary ? 3 : isSelected ? 2.5 : 1.5}
                fill={color}
                className="cursor-pointer"
                onClick={() => selectSatellite(sat.id)}
              />
              
              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={sat.position.longitude}
                  cy={sat.position.latitude}
                  r={isPrimary ? 5 : 4}
                  fill="none"
                  stroke={isPrimary ? '#3b82f6' : '#8b5cf6'}
                  strokeWidth="0.5"
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Labels Overlay */}
      {viewSettings.showLabels && (
        <div className="absolute inset-0 pointer-events-none">
          {satellites
            .filter(sat => selection.selectedSatellites.includes(sat.id))
            .map(sat => {
              // Convert lat/lon to screen position (approximation)
              const x = ((sat.position.longitude + 180) / 360) * 100;
              const y = ((90 - sat.position.latitude) / 180) * 100;
              
              return (
                <div
                  key={sat.id}
                  className="absolute px-2 py-1 bg-orbital-primary text-white text-xs font-mono rounded whitespace-nowrap transform -translate-x-1/2"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {sat.name}
                </div>
              );
            })}
        </div>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-orbital-surface/90 backdrop-blur-sm rounded-lg p-3 border border-orbital-border">
        <div className="text-xs font-semibold mb-2 text-orbital-muted uppercase tracking-wider">Legend</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {Object.entries(SATELLITE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-orbital-muted capitalize">{type.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
