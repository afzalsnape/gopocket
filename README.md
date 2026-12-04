# GoPocket Landing Page

A standalone, responsive public-facing landing page for GoPocket, including interactive chart, watchlist, indicator and workspace-control previews.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production build
```bash
npm run build
npm start
```

## Deploy
Import this folder into Vercel as a Next.js project, or connect the repository to Vercel. The landing page can be deployed separately from the existing terminal.

## Important
- All Login, Launch Terminal and Get Started buttons point to `https://zap.gopocket.in/login`.
- The landing page does not implement authentication and does not modify the existing terminal.
- Chart and watchlist previews use seeded illustrative DEMO data rendered with Lightweight Charts; they are not live market quotes. Replace them only with an authorized, verified market-data integration if live values are required.
- The workspace preview supports 4×, 2× and focus layouts, watchlist filters, indicator controls, chart drawings and locally saved workspace presets.
- The supplied dashboard screenshot is stored at `public/gopocket-terminal.webp`. The account chip in the screenshot has been blurred for public-facing use.
- Company contact details, legal pages and unverified claims have intentionally not been invented. Add approved company information before public launch.