# FarmTwin – AI-Powered Virtual Farming Lab

> **Tagline:** *Explore Before You Cultivate.*  
> **Hero:** *Your Farm. Your Digital Twin. Smarter Decisions.*

FarmTwin is a complete, browser-only agricultural digital twin web application built for a college hackathon. It runs with **no backend** and **no paid APIs**, using React + Vite, Recharts, Lucide React, Open-Meteo free APIs, `localStorage` persistence, and `jsPDF` + `html2canvas` PDF generation.

---

## Transparency & Honesty Notice

All scores displayed in FarmTwin are **illustrative scores from a rule-based prototype, not scientifically validated predictions**.

- No fabricated ML accuracy metrics, fake training datasets, or guaranteed yield claims are included.
- The **ML Model Pipeline** page documents the planned Random Forest pipeline (`Training pending – requires a genuine labelled agricultural dataset`) and exposes a pluggable `predict()` stub in `src/engine/mlModel.js`.
- All simulation formulas and crop/soil constants are open and editable in plain JavaScript.

---

## Features & Pages

1. **Landing Page** — Brand navbar, hero, introduction, problem & solution, features, 3-step workflow, supported crops, and CTA.
2. **Dashboard** — Total farms, total simulations, active farm, selected crop, digital twin preview, weather overview, risk overview, recent runs, and empty state for new users.
3. **Create & Manage Farms** — Full CRUD (create, view, edit, delete) with validation, multiple farms, and a one-click **Load Sample Farm** button.
4. **Virtual Farm View** — Animated 2D SVG digital farm reflecting soil tint, crop type, growth stage, irrigation system (Drip / Sprinkler / Flood / Rainfed), and sun/rain weather toggles.
5. **Simulation Lab** — Side-by-side **Baseline** vs **Modified** panels with synchronized sliders + number inputs, live Open-Meteo weather pre-fill, real rule-based calculation, delta cards, bar chart, intermediate formula breakdown, and automatic history saving.
6. **Risk Analysis** — Individual Water Stress, Heat Stress, and Excess Moisture cards with semicircular SVG gauges, Low/Moderate/High risk badges, explanations, plus Bar and Radar comparison charts.
7. **AI Insights (Decision Assistant)** — Template-based plain-language reasoning strictly grounded in the entered inputs and computed scores.
8. **Weather Dashboard** — Open-Meteo geocoding + 7-day forecast with temperature/rainfall chart, daily cards, loading skeletons, caching, and error/retry states.
9. **Simulation History** — Saved runs table with click-to-inspect modal, direct links to Risk Analysis & PDF Report, and delete option.
10. **Report Generation (PDF)** — Preview and download an A4 PDF report containing farm details, crop profile, inputs, results, comparison chart, explanations, and limitations.
11. **ML Model Pipeline** — Status card (`Training Pending`), 6-stage Random Forest roadmap, candidate real-world data sources, and pluggable `predict()` interface.
12. **Limitations** — Explicit assumptions, scope limits, and live dump of `SIMULATION_CONFIG`.

---

## Project Structure

```text
src/
├── components/
│   ├── AppLayout.jsx          # Collapsible sidebar, topbar, mobile menu & bottom nav
│   ├── DisclaimerBanner.jsx   # Reusable honesty notice banner
│   ├── EmptyState.jsx         # Reusable empty state card
│   ├── ErrorBoundary.jsx      # React error boundary fallback
│   ├── RiskGauge.jsx          # Semicircular SVG gauge (0–100)
│   ├── ScenarioSlider.jsx     # Synced slider + numeric input with diff pill
│   ├── ToastContainer.jsx     # Toast notification stack
│   └── VirtualFarmSVG.jsx     # Animated 2D SVG digital twin
├── context/
│   └── FarmContext.jsx        # Shared state + storage & weather coordination
├── data/
│   ├── crops.js               # 6 crop presets (Rice, Maize, Groundnut, Sugarcane, Banana, Wheat)
│   └── soils.js               # Soils, irrigation efficiencies, growth stage modifiers
├── engine/
│   ├── insights.js            # Template-based plain-language decision assistant
│   ├── mlModel.js             # Future Random Forest adapter stub (Training Pending)
│   └── simulation.js          # Transparent rule-based stress engine
├── pages/
│   ├── DashboardPage.jsx
│   ├── FarmsPage.jsx
│   ├── HistoryPage.jsx
│   ├── InsightsPage.jsx
│   ├── LandingPage.jsx
│   ├── LimitationsPage.jsx
│   ├── MLModelPage.jsx
│   ├── ReportsPage.jsx
│   ├── RiskAnalysisPage.jsx
│   ├── SimulationLabPage.jsx
│   ├── VirtualFarmPage.jsx
│   └── WeatherPage.jsx
├── services/
│   ├── storage.js             # localStorage wrapper (easily swappable for backend API)
│   └── weather.js             # Open-Meteo geocoding & 7-day forecast client
├── styles/
│   ├── global.css             # Responsive layout, components, animations
│   └── theme.css              # Design tokens (#1B4332, #52B788, #FEFAE0, #E9E4D0)
├── utils/
│   ├── constants.js           # Default inputs, slider bounds, sample farm, disclaimer
│   ├── formatters.js          # Dates, deltas, risk badges, clamp, IDs
│   └── validators.js          # Farm form validation
├── App.jsx                    # HashRouter routes + providers
└── main.jsx                   # Entry point
```

---

## Local Setup

Prerequisites: **Node.js 18+** and **npm**.

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

---

## Deployment Guides

FarmTwin uses `HashRouter` and `base: './'` in `vite.config.js`, so deep links and assets work reliably across static hosts.

### Option 1: Vercel
1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Framework Preset: **Vite** (Build command: `npm run build`, Output directory: `dist`).
4. Click **Deploy**.

### Option 2: Netlify
1. Push to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**.
3. Build command: `npm run build` | Publish directory: `dist`.
4. Click **Deploy site**.

### Option 3: GitHub Pages
1. Push to GitHub (default branch `main`).
2. Install `gh-pages`:
   ```bash
   npm install -D gh-pages
   ```
3. Add scripts to `package.json`:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```
4. Run:
   ```bash
   npm run deploy
   ```
5. In GitHub **Settings → Pages**, verify Source is set to the `gh-pages` branch.

---

## Customizing the Rule-Based Engine

Open `src/engine/simulation.js` and edit `SIMULATION_CONFIG` to adjust risk band cutoffs, humidity penalties, soil drainage sensitivity, or composite weights. Crop and soil presets live in `src/data/crops.js` and `src/data/soils.js`.

## Future Backend Migration

All persistence calls are isolated in `src/services/storage.js`. Replace those methods with `fetch()` calls to a REST/GraphQL backend without changing the React pages or simulation engine.
