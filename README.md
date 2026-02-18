# Tend 🌱

A wellness garden where every act of self-care grows a plant. No streaks, no scores — just you.

## Features

- **Living Garden** — Each wellness practice grows a unique plant. Repeated practices make plants larger.
- **4 Garden Themes** — Zen, Meadow, Tropical, Desert
- **Seasons & Day/Night** — Auto-detects time and season with visual effects (fireflies at night, falling leaves in autumn)
- **Mood Detection** — Automatically suggests mood based on your words
- **Ambient Soundscapes** — Rain, Birds, Wind, Night crickets (Tone.js)
- **Claude-Powered Reflection** — Ask Claude to notice patterns, find seasonal trends, or curate a playlist
- **Soil Composition** — Poetic visualization of your wellness pillars
- **Letters to Future You** — Write, seal, and receive back in 30 days. Sealed letters appear as ✉️ in your garden.
- **Monthly Snapshots** — Browse your garden history by month
- **Gentle Nudge** — Opt-in reminder after 3 quiet days

## Setup

```bash
npm install
npm run dev
```

## Claude Reflection (Optional)

To enable the "Reflect" tab's Claude-powered insights, create a `.env` file:

```
VITE_ANTHROPIC_API_KEY=your-api-key-here
```

Without this, the soil composition chart still works — only the conversational reflection requires an API key.

## Deploy

Works with Vercel, Netlify, or any static host:

```bash
npm run build
```

The `dist/` folder is your deployable output.

## Built With

- React + Vite
- Tailwind CSS
- Tone.js (ambient sounds)
- Claude API (reflections)
