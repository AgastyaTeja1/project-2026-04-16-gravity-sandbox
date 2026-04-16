# 🌌 Gravity Sandbox

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-FF0055?style=flat-square&logo=framer&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-54_passing-22c55e?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-8b5cf6?style=flat-square)

**A real-time 2D N-body gravitational physics sandbox.** Place stars, planets, black holes, and more — then watch the laws of Newtonian gravity unfold.

---

## The Problem It Solves

Orbital mechanics is one of the most beautiful demonstrations of physics — a set of elegant equations governing the motion of every star, planet, and moon in the universe. Yet most people never get to _feel_ it interactively. Textbooks give you equations, videos show you simulations, but neither lets you answer questions like: *"What if I dropped a black hole into the middle of a solar system?" or "Can three equal-mass stars really maintain a stable figure-eight orbit?"*

Gravity Sandbox gives you a live physics engine you can poke, prod, and experiment with. Every body obeys the exact same F = Gm₁m₂/r² law that governs our universe. The simulation runs 4 physics substeps per animation frame using symplectic Euler integration, ensuring energy conservation and orbital stability over long runs.

Whether you're a student trying to understand Kepler's laws, a developer curious about n-body algorithms, or just someone who finds it deeply satisfying to watch a moon get ejected from orbit by a passing asteroid — this is for you.

---

## Features

- **N-body physics** — Every body exerts gravitational force on every other body; F = Gm₁m₂/r², computed O(n²) each frame
- **6 celestial body types** — Stars, Planets, Moons, Asteroids, Black Holes, Neutron Stars — each with distinct mass, visual effects, and glow
- **3 collision modes** — Merge (bodies coalesce, conserving mass + momentum), Elastic (bodies bounce), None (bodies pass through)
- **6 preset scenarios** — Mini Solar System, Binary Stars, Figure-Eight orbit, Black Hole System, Triple Star System, Asteroid Belt
- **Interactive placement** — Click to place a body, drag to set its initial velocity vector
- **Pan & zoom** — Scroll to zoom, click-drag canvas to pan
- **Real-time stats** — Track total energy, total momentum, center of mass, body count, and per-body physics
- **Body inspection** — Click any body to see its position, velocity, mass, age; edit its name or mass in real time
- **Display toggles** — Orbital trails, velocity vectors, body labels, grid overlay — all toggleable
- **Keyboard shortcuts** — Full keyboard control: Space to pause, S/A/D/M for tools, Esc to deselect
- **Dark space aesthetic** — Deep space gradient background, twinkling star field, glow effects, glassmorphism UI panels
- **Motion UI** — Framer Motion animations on panel transitions, button micro-interactions, pulsing status indicators

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| React 18 | UI component tree | Concurrent rendering, hooks ecosystem |
| TypeScript 5 (strict) | Type safety | Catches physics math bugs at compile time |
| Vite 5 | Build + dev server | Sub-second HMR, fast cold starts |
| HTML5 Canvas API | Physics rendering | Direct pixel control, 60fps capable |
| Framer Motion 11 | UI animations | Declarative spring + keyframe animations |
| Tailwind CSS 3 | Utility styling | Rapid glassmorphism + dark theme composition |
| Vitest 2 | Unit testing | Native ESM, in-process, fast |
| lucide-react | Icons | Consistent, tree-shakable SVG icons |
| nginx | Production server | Static file serving, SPA routing, gzip |
| Docker + Compose | Containerization | One-command reproducible deploy |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌────────────┐  ┌────────────────────────────────────────┐ │
│  │  Left Panel │  │          HTML5 Canvas                 │ │
│  │  ─────────  │  │  ┌─────────────────────────────────┐  │ │
│  │  Controls   │  │  │  renderSimulation()             │  │ │
│  │  Scenarios  │  │  │  • drawBackground (star field)  │  │ │
│  │  Stats      │  │  │  • drawGrid                     │  │ │
│  └────────────┘  │  │  • drawTrails (fading paths)    │  │ │
│                  │  │  • drawBody (gradient + glow)   │  │ │
│  ┌────────────┐  │  │  • drawVelocityVectors          │  │ │
│  │ Right Panel │  │  │  • drawLabels                  │  │ │
│  │  ─────────  │  │  └─────────────────────────────────┘  │ │
│  │  Body Stats │  │  requestAnimationFrame loop @ 60fps   │ │
│  │  Body List  │  └────────────────────────────────────────┘ │
│  └────────────┘                                              │
└──────────────────────────┬──────────────────────────────────┘
                           │  React State
┌──────────────────────────▼──────────────────────────────────┐
│                   useSimulation() Hook                       │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Physics Loop (rAF)                                    │  │
│  │  ┌─────────────┐    ┌──────────────────────────────┐  │  │
│  │  │ stepSimul-  │    │   4x substeps per frame      │  │  │
│  │  │ ation()     │◄───│   dt = realDt × timeScale    │  │  │
│  │  └─────────────┘    └──────────────────────────────┘  │  │
│  │       │                                                │  │
│  │       ▼                                                │  │
│  │  calculateForce() × O(n²)  →  update positions        │  │
│  │  isColliding() → mergeBodies() OR elasticCollision()  │  │
│  │  calculateStats() → totalEnergy, momentum, CoM        │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
gravity-sandbox/
├── src/
│   ├── App.tsx                   # Root component, layout, keyboard shortcuts
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Tailwind base + custom scrollbar/range styles
│   ├── components/
│   │   ├── SimulationCanvas.tsx  # Canvas renderer, mouse/wheel event handling
│   │   ├── ControlPanel.tsx      # Tools, playback, display toggles, physics config
│   │   ├── ScenarioPanel.tsx     # Preset scenario list with animated selection
│   │   └── StatsPanel.tsx        # System stats, body inspector, mass editor
│   ├── lib/
│   │   ├── physics.ts            # N-body gravity, integration, collisions, stats
│   │   ├── renderer.ts           # Canvas draw functions (background, bodies, trails)
│   │   ├── useSimulation.ts      # React hook wiring physics loop to state
│   │   ├── scenarios.ts          # 6 built-in orbital scenarios
│   │   └── bodyPresets.ts        # Body types, default masses, colors, emojis
│   └── types/
│       └── index.ts              # TypeScript interfaces (CelestialBody, Scenario, etc.)
├── tests/
│   ├── setup.ts                  # Vitest setup
│   ├── physics.test.ts           # 34 physics engine unit tests
│   ├── scenarios.test.ts         # 9 scenario data integrity tests
│   └── bodyPresets.test.ts       # 11 body preset validation tests
├── public/
│   └── favicon.svg               # Orbit icon
├── dist/                         # Production build output (gitignored)
├── Dockerfile                    # Multi-stage: deps → build → nginx runner
├── docker-compose.yml            # Production one-command deploy
├── docker-compose.dev.yml        # Dev with hot reload
├── nginx.conf                    # SPA routing, gzip, security headers
├── vite.config.ts                # Build config + Vitest setup
├── tsconfig.json                 # TypeScript strict mode
├── tailwind.config.js            # Theme extensions
├── postcss.config.js             # Tailwind + autoprefixer
├── .eslintrc.cjs                 # ESLint rules
├── .prettierrc                   # Prettier formatting
├── .env.example                  # Environment variable docs
└── .gitignore                    # Standard ignores
```

---

## Quick Start (Docker)

```bash
# 1. Clone
git clone https://github.com/AgastyaTeja1/project-2026-04-16-gravity-sandbox.git
cd project-2026-04-16-gravity-sandbox

# 2. Copy env (optional — no required secrets)
cp .env.example .env

# 3. Launch
docker-compose up -d

# 4. Open
open http://localhost:3000
```

---

## Local Development Setup

### Prerequisites
- Node.js 20+ (`node --version`)
- npm 9+ (`npm --version`)

### Install & Run

```bash
# Install dependencies
npm install

# Start dev server with HMR
npm run dev
# → http://localhost:5173

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format

# Production build
npm run build
npm run preview  # Preview the build at http://localhost:4173
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Gravity Sandbox` | Browser tab title | `My Sim` |
| `VITE_APP_VERSION` | No | `1.0.0` | Displayed version | `2.0.0` |
| `VITE_GRAVITATIONAL_CONSTANT` | No | `6.674e-11` | Override G constant | `6.674e-11` |
| `VITE_MAX_BODIES` | No | `50` | Max concurrent bodies | `100` |
| `VITE_TRAIL_LENGTH` | No | `200` | Default trail length | `300` |

All variables are optional. The simulation works with zero configuration.

---

## Physics Engine

### Equations

**Gravitational force (Newton's law of universal gravitation):**
```
F = G × m₁ × m₂ / r²
```

**Force components on body i from body j:**
```
Fx = F × (xⱼ - xᵢ) / |r|
Fy = F × (yⱼ - yᵢ) / |r|
```

**Softening to avoid singularities:**
```
r² = dx² + dy² + ε   (ε = 1.0)
```

### Integration Method
Symplectic Euler (leapfrog variant) with 4 substeps per frame:
```
vₙ₊₁ = vₙ + a × dt
xₙ₊₁ = xₙ + vₙ₊₁ × dt
```

This is a first-order symplectic integrator — it conserves the symplectic structure of Hamiltonian mechanics, giving much better long-term energy conservation than naive Euler integration.

### Collision Modes

| Mode | Behavior | Conserves |
|---|---|---|
| **Merge** | Bodies combine into one | Mass ✓ Momentum ✓ |
| **Elastic** | Bodies bounce | Momentum ✓ KE ✓ |
| **None** | Bodies pass through | — |

**Merge formula (center of mass):**
```
x_merged = (m₁x₁ + m₂x₂) / (m₁ + m₂)
r_merged = ∛(r₁³ + r₂³)
```

**Elastic collision impulse:**
```
J = 2 × (v₁ - v₂)·n̂ / (m₁ + m₂)
```

### Performance
- **O(n²)** force calculations — suitable for up to ~100 bodies at 60fps
- **4 substeps** per frame for numerical stability
- **Trail fading** — each trail point decays α × 0.97 per step; points below 0.01 are pruned

---

## API Documentation

This is a purely client-side application with no backend API. The internal physics API:

### `calculateForce(body1, body2, G): [fx, fy]`
Returns gravitational force acting on `body1` due to `body2`.

### `stepSimulation(bodies, dt, G, collisionMode, trailLength): CelestialBody[]`
Advances the simulation by `dt` seconds. Returns new body array (immutable update).

### `calculateStats(bodies, G): PhysicsStats`
Returns `{ totalKineticEnergy, totalPotentialEnergy, totalEnergy, totalMomentumX, totalMomentumY, centerOfMassX, centerOfMassY, bodyCount }`.

### `mergeBodies(b1, b2): CelestialBody`
Merges two bodies, conserving mass and momentum.

### `orbitalVelocity(centralMass, orbitRadius, G): number`
Returns the circular orbital speed: `√(GM/r)`.

---

## Database Schema

No database — all state is in-memory React state (`useSimulation` hook). State shape:

```typescript
SimulationState {
  bodies:                CelestialBody[]    // All simulated bodies
  paused:                boolean
  timeScale:             number             // Physics time multiplier
  showTrails/Vectors/
    Labels/Grid:         boolean            // Display toggles
  gravitationalConstant: number             // G value
  collisionMode:         'merge' | 'elastic' | 'none'
  trailLength:           number             // Max trail points
  totalEnergy:           number             // Updated each frame
  totalMomentum:         number
  stepCount:             number
}

CelestialBody {
  id, name, type:    string
  x, y, vx, vy:     number   // Position and velocity
  mass, radius:      number
  color, glowColor:  string   // CSS hex colors
  trail:             TrailPoint[]  // { x, y, alpha }
  merged:            boolean
  age:               number    // Step count since creation
}
```

---

## Design System

### Colors
| Token | Value | Usage |
|---|---|---|
| Space-900 | `#030308` | App background |
| Space-800 | `#060614` | Deep bg gradient |
| Space-700 | `#0A0A1E` | Panel backgrounds |
| Violet-500 | `#8b5cf6` | Primary accent, active states |
| Cyan-300 | `#67e8f9` | Velocity vectors, gradient text |
| Amber-400 | `#fbbf24` | Paused state indicator |
| Emerald-400 | `#34d399` | Running state indicator |

### Typography
- UI: System `-apple-system, BlinkMacSystemFont, Segoe UI, Roboto`
- Monospace (stats, values): `JetBrains Mono, Fira Code, Consolas`
- Scale: `[10px, 11px, 12px, 14px, 18px]` — compact information density

### Design Trends Implemented

1. **Glassmorphism** — All panels use `backdrop-blur-md bg-white/5 border border-white/10` frosted glass, giving depth against the space background
2. **Motion UI** — Framer Motion `AnimatePresence` on panel show/hide, `initial/animate/exit` on body inspector, staggered scenario list entries, spinning atom header icon
3. **Micro-interactions** — `whileTap={{ scale: 0.9/0.94 }}` on all buttons, `whileHover={{ scale: 1.05, x: 3 }}`, active:scale-95 equivalent via Framer
4. **Gradient accents** — Header title uses `bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text`, help modal title same treatment
5. **Dark mode** — Fully dark-first design; no light mode needed given the space theme
6. **Neubrutalism touches** — Strong border contrasts on active tool buttons, high-contrast accent blocks for collision mode selector
7. **Particle effects** — Twinkling star field background (200 procedural stars with sinusoidal alpha variation), body glow gradients, black hole accretion disk

---

## Performance

### Build Optimizations
- **Code splitting**: vendor (React/ReactDOM), motion (Framer), app chunks — parallel loading
- **Gzip** enabled in nginx: CSS 16→4 KB, app JS 46→14 KB, vendor 134→43 KB
- **Immutable cache** headers on all static assets (1-year max-age)

### Runtime Physics
- Symplectic integration avoids energy drift over long simulations
- Trail arrays are pruned each step (O(n) cleanup) preventing memory growth
- Physics loop runs in `requestAnimationFrame` — automatically throttles when tab is hidden
- `stateRef` pattern ensures physics loop reads latest state without unnecessary closures

### Rendering
- All drawing uses the native Canvas 2D API — no DOM overhead for body rendering
- Background star field is initialized once and reused (stars don't move)
- Gradient objects created fresh each frame (needed for correct body positions)

---

## Security

- **No backend, no user data stored** — purely client-side; nothing to exfiltrate
- **No `eval` or dynamic code execution** — physics is pure TypeScript math
- **nginx security headers**: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`, `Referrer-Policy`
- **TypeScript strict mode** — prevents null dereferences and type confusion bugs
- **No environment secrets** — all VITE_ vars are optional cosmetic overrides

---

## Deployment

### Docker Compose (recommended)
```bash
docker-compose up -d
# App runs at http://localhost:3000
```

### Railway
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login and deploy
railway login
railway init
railway up
```

### Fly.io
```bash
# 1. Install flyctl
curl -L https://fly.io/install.sh | sh

# 2. Launch
fly launch    # Detects Dockerfile automatically
fly deploy
```

### DigitalOcean App Platform
1. Connect GitHub repo in DO App Platform
2. Select "Dockerfile" as build method
3. Set port to 80
4. Deploy

### VPS (nginx)
```bash
# Build locally
npm run build

# Copy dist/ to server
rsync -avz dist/ user@server:/var/www/gravity-sandbox/

# Configure nginx on server (see nginx.conf for reference)
```

---

## Known Limitations

- **O(n²) complexity** — Performance degrades above ~80 simultaneous bodies at 60fps
- **2D only** — Real orbital mechanics are 3D; this is a planar simulation
- **Symplectic Euler** — More accurate than Euler but less accurate than RK4 or Verlet for long integrations
- **No gravity field visualization** — Field lines/contours would be a nice addition
- **No save/load** — Scenarios can't be exported to JSON from the UI (though `SCENARIOS` array in code can be extended)
- **Pixel-space coordinates** — Body positions are in screen pixels, not realistic astronomical units; masses are real SI kg but distances are not
- **No mobile touch support** — Touch/pinch-to-zoom not yet implemented

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make changes following the coding standards below
4. Add tests for new physics functions
5. Ensure `npm test` passes and `npm run build` is clean
6. Submit a pull request with a clear description

### Coding Standards
- TypeScript strict mode — no `any` unless unavoidable
- Physics functions must be pure (no side effects, no React imports)
- All new physics functions must have corresponding unit tests
- Components use function components + hooks only
- Follow existing naming: `camelCase` for functions, `PascalCase` for components/types
- Run `npm run format` before committing

---

## License

MIT License — see [LICENSE](LICENSE) file.

Built with love, coffee, and Newtonian gravity.
