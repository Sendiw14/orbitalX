# OrbitalX Development Guide

## Project Overview

OrbitalX is a production-ready satellite intelligence platform that transforms orbital telemetry into navigable, explainable insight. Built with modern web technologies, it provides real-time satellite tracking, trajectory prediction, collision analysis, and anomaly detection through an intuitive mission-control interface.

## Technology Stack

### Core Framework
- **Next.js 14.2.35** - React framework with App Router
- **React 18.3.1** - UI library
- **TypeScript 5.7** - Type-safe development

### 3D Visualization
- **Three.js 0.169** - 3D graphics engine
- **@react-three/fiber 8.17** - React renderer for Three.js
- **@react-three/drei 9.117** - Useful helpers and prebuilt components

### State Management & UI
- **Zustand 5.0** - Lightweight state management
- **TailwindCSS 3.4** - Utility-first CSS framework
- **Lucide React 0.460** - Icon library

### Development Tools
- **ESLint 8.57** - Code quality linting
- **TypeScript Compiler** - Type checking
- **PostCSS 8.4** - CSS transformation
- **Autoprefixer 10.4** - Browser prefix management

## Project Structure

```
OrbitalX/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/
│   │   │   ├── satellites/route.ts   # Satellite data endpoint
│   │   │   └── status/route.ts       # System health endpoint
│   │   ├── layout.tsx                # Root layout with fonts
│   │   ├── page.tsx                  # Entry point
│   │   └── globals.css               # Global styles & utilities
│   ├── components/                   # React components
│   │   ├── MissionControl.tsx        # Main orchestrator component
│   │   ├── layout/
│   │   │   ├── Header.tsx            # Top navigation bar
│   │   │   ├── Sidebar.tsx           # Left panel with tabs
│   │   │   └── StatusBar.tsx         # Footer with system status
│   │   ├── visualization/
│   │   │   └── MainVisualization.tsx # 3D/2D visualization
│   │   ├── timeline/
│   │   │   └── Timeline.tsx          # Timeline controls & scrubbing
│   │   ├── alerts/
│   │   │   └── AlertBar.tsx          # Alert notification banner
│   │   └── panels/
│   │       └── SatelliteDetail.tsx   # Satellite info panel
│   ├── store/
│   │   └── orbitalStore.ts           # Zustand store (state management)
│   ├── lib/
│   │   ├── orbital.ts                # Orbital mechanics calculations
│   │   ├── constants.ts              # Configuration constants
│   │   ├── utils.ts                  # Utility functions
│   │   └── mockData.ts               # Mock data generators
│   └── types/
│       └── index.ts                  # TypeScript type definitions
├── public/
│   └── favicon.svg                   # App favicon
├── .eslintrc.json                    # ESLint configuration
├── .gitignore                        # Git ignore rules
├── next.config.mjs                   # Next.js configuration
├── package.json                      # Dependencies
├── tailwind.config.ts                # TailwindCSS configuration
├── tsconfig.json                     # TypeScript configuration
└── README.md                         # User documentation

```

## Development Commands

### Setup
```bash
npm install              # Install dependencies
```

### Development
```bash
npm run dev             # Start development server (http://localhost:3000)
```

### Production
```bash
npm run build           # Build for production
npm run start           # Start production server
```

### Code Quality
```bash
npm run lint            # Run ESLint
npm run type-check      # Run TypeScript compiler
```

### All Checks
```bash
npm run type-check && npm run lint && npm run build
```

## Key Features

### 1. Real-Time Satellite Tracking
- 15 mock satellites with authentic TLE data
- Live position propagation using simplified SGP4 algorithm
- Automatic updates at configurable intervals
- Ground track visualization on 2D map

### 2. 3D/2D Visualization
- **3D Globe**: Interactive Earth with satellite markers, orbit paths, and atmosphere glow
- **2D Map**: Equirectangular projection with ground tracks
- Toggle between views with keyboard shortcut (V)
- Orbit grid display with lat/lon lines

### 3. Timeline Control
- Play/pause functionality
- Configurable playback speeds (0.1x to 3600x)
- Timeline scrubbing with mouse
- Mode selection: Realtime, Historical, Prediction
- Time jump controls (±1 hour)

### 4. Alert System
- Collision probability warnings
- Anomaly detection and reporting
- Manual acknowledge/dismiss actions
- Alert severity levels: Info, Warning, Critical
- Persistent alert history

### 5. Selection & Detail Panel
- Single/multiple satellite selection
- Comparison mode for analyzing multiple satellites
- Detailed information panel with:
  - Current position (lat/lon/altitude)
  - Orbital parameters (inclination, eccentricity, etc.)
  - Mission information (operator, constellation)
  - Active warnings and predictions
  - Prediction confidence metrics

### 6. Satellite Analysis
- Orbital element calculations and display
- Collision event tracking with miss distances
- Anomaly history and status
- Mission summary generation
- Behavioral fingerprinting

### 7. Sidebar Panels
- **Satellites Tab**: Filterable list grouped by type
- **Alerts Tab**: Active alerts with quick summary
- **Analysis Tab**: Mission summary and clusters
- **View Tab**: Display settings and keyboard shortcuts

### 8. API Endpoints
- `GET /api/status` - System health status
- `GET /api/satellites` - Satellite data with positions

## State Management (Zustand Store)

### Data State
```typescript
- satellites[]           // Array of satellite objects
- collisions[]          // Collision events
- anomalies[]           // Detected anomalies
- alerts[]              // System alerts
- clusters[]            // Satellite groupings
- missionSummary        // Daily summary
- systemStatus          // System health
```

### UI State
```typescript
- timeline              // Current time, playback speed, mode
- viewSettings          // 3D/2D, show orbits/labels/trails/etc
- selection             // Selected satellites, primary satellite
- filter                // Search query, type filters, etc
- sidebarOpen           // Sidebar visibility
- activePanel           // Current sidebar tab
- isLoading             // Data loading state
- error                 // Error messages
```

### Store Actions
- `initializeData()` - Load initial mock data
- `updateTime(date)` - Update current time and satellite positions
- `selectSatellite(id)` - Select a satellite
- `togglePlayback()` - Play/pause timeline
- `setPlaybackSpeed(speed)` - Set playback multiplier
- `acknowledgeAlert(id)` - Mark alert as seen
- `dismissAlert(id)` - Hide alert
- `updateViewSettings(settings)` - Update display options
- `updateFilter(filter)` - Update search/filters

## Orbital Mechanics

### TLE Parsing
Parses Two-Line Element sets to extract:
- NORAD catalog ID
- Epoch date
- Orbital elements

### SGP4 Propagation (Simplified)
Calculates satellite position at any given time using:
- Kepler's equation solving
- Mean anomaly → true anomaly conversion
- ECI coordinate generation
- Geodetic conversion (lat/lon/altitude)

### Coordinate Transforms
- **ECI → Geodetic**: Earth-Centered Inertial → lat/lon/altitude
- **Geodetic → ECI**: lat/lon/altitude → Earth-Centered Inertial
- **GMST Calculation**: Greenwich Mean Sidereal Time

### Orbital Parameters Calculated
- Semi-major axis
- Apogee/Perigee
- Orbital period
- Mean motion
- And more...

## Mock Data

### Satellite Generator
Creates 15 mock satellites with:
- Real TLE data (ISS, GPS, Starlink, OneWeb, GOES, etc.)
- Authentic orbital elements
- Realistic positions and velocities
- Operator and constellation info

### Collision Events
3 sample collision scenarios with:
- Time of closest approach
- Miss distance
- Collision probability
- Risk level assessment

### Anomalies
Sample anomalies including:
- Unexpected maneuvers
- Altitude deviations
- Orbital drift
- Investigation status

### Alerts
System-generated alerts for:
- Collision warnings
- Anomaly detection
- Prediction updates
- System status

## Styling & Theme

### Color Palette
- **orbital-bg**: `#0a0a0f` - Main background
- **orbital-surface**: `#12121a` - Panels/surfaces
- **orbital-elevated**: `#1a1a24` - Elevated elements
- **orbital-border**: `#2a2a3a` - Borders
- **orbital-primary**: `#3b82f6` - Primary actions (Blue)
- **orbital-accent**: `#06b6d4` - Accents (Cyan)
- **orbital-success**: `#22c55e` - Success (Green)
- **orbital-warning**: `#f59e0b` - Warnings (Amber)
- **orbital-danger**: `#ef4444` - Critical (Red)

### Custom Utilities
- Buttons: `.btn-primary`, `.btn-secondary`, `.btn-danger`
- Panels: `.panel`, `.panel-elevated`
- Inputs: `.input-field`
- Indicators: `.status-indicator`
- And more...

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause timeline |
| O | Toggle orbit display |
| L | Toggle labels |
| V | Toggle 3D/2D view |
| Escape | Clear selection |
| / | Focus search |

## Build Optimization

### Production Build Stats
- Main page: 251 kB gzipped
- First Load JS: 338 kB
- Shared chunks: 87.3 kB
- Total modules: ~1700

### Optimization Techniques
- Next.js automatic code splitting
- Three.js WebGL context management
- Zustand shallow subscriptions
- React memo for visualization components
- CSS-in-JS with TailwindCSS

## Error Handling

### Type Safety
- Strict TypeScript mode
- Comprehensive type definitions
- No `any` types used

### Runtime Safety
- Try/catch in data initialization
- Error state management
- User-friendly error messages
- Loading states during async operations

### Linting
- ESLint with Next.js rules
- No unused imports or variables
- Consistent code style

## Future Enhancement Opportunities

### Real Data Integration
- CelesTrak API for real TLE data
- Space-Track for comprehensive data
- Real-time data feeds

### Advanced Features
- ML-based anomaly detection
- Machine learning trajectory prediction
- Advanced conjunction analysis
- Satellite communication links
- Ground station coverage analysis
- Debris avoidance recommendations

### Performance
- Web Workers for orbital calculations
- Virtual scrolling for large satellite lists
- Progressive loading of visualization
- Caching strategies

### UI/UX
- Dark/light theme toggle
- Customizable dashboard
- Export functionality
- Historical playback with recordings
- Advanced filtering options

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel deploy
```

### Docker
```bash
docker build -t orbitalx .
docker run -p 3000:3000 orbitalx
```

### Traditional Server
```bash
npm run build
npm run start
```

## Testing

While not included in the current build, recommended testing setup:
- **Jest** for unit tests
- **React Testing Library** for component tests
- **Cypress** for E2E tests

## Contributing

1. Create a feature branch
2. Make your changes
3. Run `npm run lint && npm run type-check`
4. Commit with descriptive message
5. Create a Pull Request

## License

MIT License - See LICENSE file

## Support

For issues, questions, or suggestions:
- Check the README.md
- Review the copilot-instructions.md
- Examine component code and comments

---

**Built with ❤️ for satellite enthusiasts and space professionals**
