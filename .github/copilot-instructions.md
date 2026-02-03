# OrbitalX Development Instructions

## Quick Start

```bash
# Install dependencies
npm install

# Development
npm run dev          # http://localhost:3000

# Production
npm run build
npm run start

# Verification
npm run type-check   # TypeScript validation
npm run lint         # ESLint validation
```

## Project Overview
OrbitalX is a production-ready satellite intelligence platform built with Next.js 14, TypeScript, Three.js/React Three Fiber, and TailwindCSS.

## Key Technologies
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript 5.7
- **3D Visualization**: Three.js with React Three Fiber & Drei
- **State Management**: Zustand 5.0
- **Styling**: TailwindCSS 3.4 with custom mission-control theme
- **Icons**: Lucide React

## Project Structure
```
src/
├── app/                 # Next.js App Router pages
│   ├── api/            # API routes
│   │   ├── satellites/ # Satellite data endpoint
│   │   └── status/     # System status endpoint
│   ├── globals.css     # Global styles with Tailwind
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Main entry point
├── components/          # React components
│   ├── MissionControl.tsx  # Main dashboard orchestrator
│   ├── layout/         # Header, Sidebar, StatusBar
│   ├── visualization/  # 3D/2D rendering with Three.js
│   ├── timeline/       # Time controls and scrubbing
│   ├── alerts/         # Alert notification system
│   └── panels/         # Detail panels (satellite info)
├── store/              # Zustand state management
│   └── orbitalStore.ts # Global application state
├── lib/                # Utilities and constants
│   ├── constants.ts    # Configuration values
│   ├── mockData.ts     # Demo satellite data
│   ├── orbital.ts      # Orbital mechanics (TLE propagation)
│   └── utils.ts        # Helper functions
└── types/              # TypeScript definitions
    └── index.ts        # All type definitions
```

## Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Key Features
1. **Real-time satellite tracking** with TLE data propagation
2. **3D globe visualization** using Three.js/React Three Fiber
3. **2D map view** with SVG-based ground tracks
4. **Timeline scrubbing** with variable playback speeds
5. **Alert system** for collision warnings and anomalies
6. **Satellite detail panels** with orbital parameters
7. **Multi-satellite selection** and comparison
8. **Behavioral analysis** and mission summaries

## Coding Conventions
- Use `'use client'` directive for client-side components
- Follow the existing component structure patterns
- Use Zustand store for global state
- Prefer functional components with hooks
- Use TailwindCSS with custom `orbital-*` color classes
- Keep Three.js logic isolated in visualization components

## Theme Colors
- `orbital-bg`: #0a0a0f (background)
- `orbital-surface`: #12121a (panels)
- `orbital-elevated`: #1a1a24 (elevated elements)
- `orbital-border`: #2a2a3a (borders)
- `orbital-primary`: #3b82f6 (primary actions)
- `orbital-accent`: #06b6d4 (accents)
- `orbital-success`: #22c55e (success states)
- `orbital-warning`: #f59e0b (warnings)
- `orbital-danger`: #ef4444 (critical alerts)

## Keyboard Shortcuts
- `Space` - Play/Pause timeline
- `O` - Toggle orbit display
- `L` - Toggle labels
- `V` - Toggle 2D/3D view
- `Escape` - Clear selection
- `/` - Focus search

## API Endpoints
- `GET /api/status` - System health status
- `GET /api/satellites` - All satellite data

## State Management
The Zustand store (`orbitalStore.ts`) manages:
- Satellite data and positions
- Timeline state (current time, playback)
- Selection state (selected satellites)
- View settings (2D/3D, labels, orbits)
- Alerts and anomalies
- System status
