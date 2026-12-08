# Mekala Manoj Kumar - 3D Personal Portfolio

A responsive 3D personal portfolio built with **React**, **Vite**, **TypeScript**, **Three.js / React Three Fiber**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide React**.

---

## Features

- **Lazy-Loaded 3D Interactive Core (`HeroCanvas`)**:
  - Quantum cyber-core featuring a Coral wireframe torus knot, Warm Gold core, concentric orbiting rings, pointer-driven parallax, floating tech tokens (`< / >`, `{ AI }`, `py`, `ts`, `01`), and satellite nodes.
- **Interactive Mini 3D Cyber Logic Knot (`MiniCyberCore`)**:
  - Drag-to-orbit 3D companion inside the About section with static reduced-motion fallback.
- **Ambient Starfield Particles (`StarfieldBackground`)**:
  - High-FPS spherical starfield tuned to Deep Obsidian (`#0D0B12`), Coral (`#FF6B4A`), Amber (`#F59E0B`), and Gold (`#FBBF24`).
- **Motion & Accessibility Controls**:
  - Respects OS `prefers-reduced-motion` and provides a **3D Active / 3D Reduced** toggle in the navbar across all 3D canvases, tilt cards, and animations.
  - WebGL `CanvasErrorBoundary` fallbacks, keyboard focus rings, active section highlighting, and Escape-key dismissal for the mobile drawer.
- **Verified Portfolio Content (`src/data/portfolioData.ts`)**:
  - Centurion University of Technology and Management (B.Tech CSE - Data Science, 8.5/10 CGPA).
  - 17 featured projects in a 3-column grid with category tabs, live search, clear/reset controls, and source links.
  - Collapsible Internships & Achievements timeline, 8 certifications, and 6 service offerings.
- **Resilient Resume Download & Contact Tools**:
  - Blob-streamed PDF resume download (`public/Mekala_Manoj_Kumar_Resume.pdf`) with fallback and toast feedback.
  - Validated contact form with `mailto:` launch, one-click **Copy Draft** fallback, and safe clipboard copy.
  - Local-only portrait preview upload (JPG, PNG, WEBP, GIF up to 5 MB).

---

## Local Development & Build (Windows PowerShell)

### Prerequisites
- Node.js (`v18+`, verified on `v22.17.1`)
- npm (`v10+`)

### Quickstart
```powershell
# Install dependencies
npm install

# Start local development server
npm run dev
```
Visit `http://localhost:5173/` in your browser.

### Type Check & Production Build
```powershell
# Type check only
npx tsc --noEmit

# Full type check and production build
npm run build

# Preview production bundle locally
npm run preview
```

---

## Project Assets

- **Profile Portrait**: `public/manoj-profile.jpg`
- **Resume PDF**: `public/Mekala_Manoj_Kumar_Resume.pdf`
