# TODO: Next.js 15 + Three.js Scroll-Driven Website

## Phase 1: Configuration Files
- [x] package.json - Pin exact dependency versions
- [x] next.config.js - Standalone output, unoptimized images
- [x] tsconfig.json - Strict mode
- [x] tailwind.config.ts - Tailwind v3.4 config
- [x] postcss.config.mjs - PostCSS for Tailwind v3

## Phase 2: Core Application Files
- [x] app/layout.tsx - Root layout with fonts, metadata
- [x] app/globals.css - Tailwind directives, custom styles
- [x] app/page.tsx - Main page with scroll container, Canvas, UI

## Phase 3: Three.js Components
- [x] components/FramePlane.tsx - 16:9 plane with texture, lights, rotation
- [x] components/ParticleField.tsx - 800 glowing orbs, scroll-speed tied
- [x] components/UIOverlay.tsx - Frame counter, progress bar, markers, title, subtitle
- [x] components/LoadingIndicator.tsx - Loading spinner until batch 1 ready

## Phase 4: Custom Hooks
- [x] hooks/useScrollFrame.ts - GSAP ScrollTrigger, frame mapping
- [x] hooks/useFramePreloader.ts - 4-batch frame loading with requestIdleCallback
- [x] hooks/usePerformanceMode.ts - Low-end GPU & battery detection

## Phase 5: Utilities
- [x] lib/performance.ts - GPU detection helpers
- [x] lib/frameCache.ts - LRU cache for last 3 frames
- [x] scripts/validate-frames.js - Build-time frame validation

## Phase 6: Build & Validate
- [ ] npm install
- [ ] node scripts/validate-frames.js
- [ ] npm run build

