# Momentum: Stranded

A 2D top-down physics browser game built with **Phaser 3** + **Matter.js**.  
Push alien spheres into environmental hazards using limited "Force" energy.

## Play (no build step required)

The project runs as a **plain static site** — no bundler or `npm install` needed.

### Option 1 – GitHub Codespaces / any static server

```bash
# From the repo root, serve with any static file server, e.g.:
npx serve .
# or
python -m http.server 8080
```

Then open `http://localhost:8080` (or whatever port) in your browser.

### Option 2 – VS Code Live Server

Open the repo in VS Code, right-click `index.html` → **Open with Live Server**.

### Option 3 – Direct file open

Simply open `index.html` in a modern browser that supports ES modules and import maps  
(Chrome 89+, Firefox 108+, Safari 16.4+).  
> **Note:** Some browsers block ES module imports from `file://` origins due to CORS.  
> Use a local server (Option 1 or 2) if you see import errors.

### How it works (no bundler)

`index.html` includes an **import map** that tells the browser where to load Phaser 3  
and seedrandom from the jsDelivr CDN:

```html
<script type="importmap">
{
  "imports": {
    "phaser": "https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.esm.js",
    "seedrandom": "https://cdn.jsdelivr.net/npm/seedrandom@3.0.5/+esm"
  }
}
</script>
```

All other game code lives in `src/` as native ES modules loaded directly by the browser.

## Optional: build with Vite

If you prefer a bundled/minified production build:

```bash
npm install
npm run build   # output in dist/
npm run dev     # local dev server with HMR
```

## Game Modes

| Mode | Description |
|------|-------------|
| **Rogue** | Infinite procedural arenas, increasing difficulty |
| **Skirmish** | Procedural arena with AI-controlled enemy turns |
| **PvP** | Local hotseat — two players alternate shots |
| **Campaign** | 10 hand-crafted missions with progression locking |

## Controls

- **Click & drag** your ball (green) *backward* to aim
- **Release** to shoot — the longer the drag, the more power
- The trajectory preview and **Force cost** are shown while aiming
- Push all enemy balls (red) into hazards to win!

## Architecture

```
src/
├── main.js                 Phaser game config
├── constants.js            Tile types, weight classes, colors
├── audio/ZzFX.js           Inline ZzFX procedural audio
├── entities/Ball.js        Matter.js ball with weight/HP/effects
├── systems/
│   ├── ForceSystem.js      Resource pool (power × weight cost)
│   ├── HazardSystem.js     Abyss / Water / Spikes / Fans / Streams
│   ├── LevelGen.js         Seeded deterministic 50×50 tilemap
│   └── AISystem.js         Skirmish enemy AI
└── scenes/
    ├── BootScene.js
    ├── MenuScene.js
    ├── GameScene.js
    ├── UIScene.js
    └── CampaignScene.js
```
