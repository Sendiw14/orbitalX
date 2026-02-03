# OrbitalX

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-0.170-black?style=for-the-badge&logo=three.js" alt="Three.js" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="TailwindCSS" />
</div>

<br />

<div align="center">
  <strong>🛰️ Production-Ready Satellite Intelligence Platform</strong>
  <p>Transform orbital telemetry into navigable, explainable insight</p>
</div>

---

## 🎯 Overview

**OrbitalX** is a modern mission-control system designed to help humans observe, predict, and reason about satellite behavior across time. It combines live telemetry, historical context, and predictive intelligence in a single coherent interface.

OrbitalX is not a map. It's an intelligence platform that turns raw orbital data into understanding.

## ✨ Features

### Core Orbital Intelligence
- **Real-time Satellite Tracking** - Live position propagation using TLE data
- **3D/2D Visualization** - High-performance WebGL globe and 2D map views
- **Historical Playback** - Fully reproducible timeline with scrubbing controls
- **Trajectory Prediction** - AI-based predictions with uncertainty indicators
- **Collision Analysis** - Probability assessment with temporal context
- **Anomaly Detection** - Behavioral deviation monitoring

### Predictive & Analytical Layer
- **Mission Summaries** - AI-generated daily operational overviews
- **Event Annotation** - Automatic flagging of significant orbital events
- **Behavioral Fingerprinting** - Long-term satellite behavior characterization
- **Confidence Scoring** - Transparent trust indicators for all predictions

### Visual Experience
- **Mission-Control Dashboard** - Dark, professional interface
- **Timeline Scrubbing** - Time-warp playback for past and projected states
- **Multi-Satellite Comparison** - Synchronized timeline analysis
- **Environmental Layers** - Debris fields, atmospheric effects

### Alerts & Operations
- **Real-time Alerts** - Collision warnings, anomaly notifications
- **Alert Management** - Acknowledge, dismiss, and review actions
- **System Status** - Component health and data quality monitoring

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0 or higher
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/orbitalx.git
cd orbitalx

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the platform.

## 📁 Project Structure

```
orbitalx/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Main entry
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── MissionControl.tsx  # Main dashboard
│   │   ├── layout/             # Header, Sidebar, StatusBar
│   │   ├── visualization/      # 3D/2D rendering
│   │   ├── timeline/           # Time controls
│   │   ├── alerts/             # Alert system
│   │   └── panels/             # Detail panels
│   ├── store/
│   │   └── orbitalStore.ts     # Zustand global state
│   ├── lib/
│   │   ├── constants.ts        # Configuration
│   │   ├── orbital.ts          # Orbital mechanics
│   │   ├── mockData.ts         # Demo data
│   │   └── utils.ts            # Utilities
│   └── types/
│       └── index.ts            # TypeScript definitions
├── public/                     # Static assets
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

## 🎮 Usage

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play/Pause timeline |
| `O` | Toggle orbit display |
| `L` | Toggle satellite labels |
| `V` | Toggle 2D/3D view |
| `Escape` | Clear selection |
| `/` | Focus search |

### Navigation

- **Mouse Drag** - Rotate globe (3D mode)
- **Scroll** - Zoom in/out
- **Click Satellite** - Select and view details
- **Timeline Slider** - Scrub through time

## 🛠️ Development

### Commands

```bash
# Development with Turbopack
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Type checking
npm run type-check

# Linting
npm run lint
```

### Architecture

OrbitalX uses a modern React architecture:

- **Next.js 15** with App Router for routing and server components
- **Zustand** for lightweight, performant state management
- **React Three Fiber** for declarative 3D rendering
- **TailwindCSS** with custom theme for consistent styling

### Data Flow

```
TLE Data → Orbital Propagation → Position Calculation → 3D/2D Rendering
                    ↓
            State Management (Zustand)
                    ↓
        Components Subscribe to Updates
```

## 🎨 Design Philosophy

OrbitalX follows these design principles:

1. **Clarity over Decoration** - Every visual element serves a purpose
2. **Calm under Pressure** - Interface remains stable during alerts
3. **Transparency** - All predictions show confidence levels
4. **Determinism** - Reproducible analysis results
5. **Performance** - WebGL-optimized for smooth interaction

## 📊 Satellite Data

The demo uses realistic TLE data for satellites including:
- **ISS** - International Space Station
- **Starlink** - SpaceX constellation
- **GPS** - Navigation satellites
- **GOES** - Weather satellites
- **Hubble** - Space telescope
- Various debris objects

## 🔧 Configuration

### Environment Variables

```env
# Optional: API endpoints for live data
NEXT_PUBLIC_TLE_API=https://api.example.com/tle
NEXT_PUBLIC_SPACE_TRACK_API=https://www.space-track.org
```

### Theme Customization

Edit `tailwind.config.ts` to customize the color palette:

```typescript
colors: {
  orbital: {
    bg: '#0a0a0f',
    surface: '#12121a',
    primary: '#3b82f6',
    // ... more colors
  }
}
```

## 🚢 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance

- **60 FPS** target for 3D visualization
- **5000+ satellites** render capability
- **WebGL 2.0** for hardware acceleration
- **Intelligent caching** for API responses
- **Code splitting** for fast initial load

## 🔒 Security

- No sensitive data stored client-side
- All API calls use HTTPS
- Input sanitization for search queries
- CSP headers configured

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [CelesTrak](https://celestrak.org/) for TLE data
- [Space-Track](https://www.space-track.org/) for orbital data
- [satellite.js](https://github.com/shashwatak/satellite-js) for SGP4 algorithms
- [Three.js](https://threejs.org/) for 3D rendering

---

<div align="center">
  <strong>Built for operators, analysts, and researchers who need to understand satellite behavior.</strong>
  <br />
  <sub>OrbitalX - Satellite Intelligence Platform</sub>
</div>
