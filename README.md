# Kishan Panchal — Portfolio

A single-page developer portfolio presented as an **AI engineering workspace**. One cloud of particles, rendered with three.js, sits behind the page and morphs into a different form for each section as you scroll. Built for recruiters and engineering hiring managers.

## Stack

- **React 18 + Vite**
- **three.js** with a custom particle shader (morphing, noise drift, depth of field, cursor repulsion)
- **Lenis** inertial smooth scroll
- **Plain CSS** in `src/styles/globals.css`: glass panes, CSS scroll-driven reveals, load sequence
- **Vercel serverless functions** in `api/` (contact email via Resend, GitHub contributions). The current design does not call them; they are kept for future use.

## How it fits together

| Path | What it does |
|---|---|
| `src/data/content.js` | All copy, plus the `scenes` list that maps each section to a particle form, side, scale and colours |
| `src/engine/forms.js` | Generates the particle positions for every form (sphere, helix, neural net, pipeline, wave field, service cluster, rings, signal, galaxy) |
| `src/engine/shaders.js` | GLSL for the particle cloud |
| `src/engine/stage.js` | The three.js stage: renderer, camera, morphing between forms from the scroll position |
| `src/engine/scroll.js` | Lenis and the scroll-offset to scene-pair mapping |
| `src/App.jsx` | Wires scroll, stage and scroll-driven UI (active scene, accent colour, pinned pipeline step) |
| `src/components/` | Workspace shell, command palette, loader, cursor, and one component per section |

To add or reorder a section, edit `scenes` in `content.js` and add a matching `<section id>` component. To add a form, add a generator in `forms.js` and reference its name from a scene.

Motion is always on: the site does not switch to a reduced-motion mode, although the engine and sections still accept a `reduced` flag (see `src/App.jsx`).

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the production build
```

> Note: the `/api/*` serverless functions only run on Vercel (or `vercel dev`). The current design does not call them.

## Environment variables

Copy `.env.example` → `.env` and fill in:

| Name | Purpose |
|---|---|
| `GITHUB_TOKEN` | Classic PAT (`read:user`) for the GitHub contribution graph (GraphQL). Server-side only. |
| `RESEND_API_KEY` | Resend API key for the contact-form email function. Server-side only. |

`.env` is gitignored — never commit secrets.

## Content

All copy lives in [`src/data/content.js`](src/data/content.js) — the single source of truth. Edit there; sections are presentational.

## Deployment

See [`DEPLOY.md`](DEPLOY.md) for the full Vercel checklist.

## Credits

- **Simplex noise GLSL:** Ian McEwan / Ashima Arts, MIT licence ([webgl-noise](https://github.com/ashima/webgl-noise)).
