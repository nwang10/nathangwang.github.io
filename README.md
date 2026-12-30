# Nathan Wang

My portfolio: a Wisconsin dairy farm, my name standing in the pasture, and a UFO that follows your cursor and abducts the cows. Scroll and the camera flies down the road, past a landmark for every job and project.

**Live:** https://nwang10.github.io/nathangwang.github.io/

## What's in the field

- **Tractor beam.** Hover over letters and cows to lift them. Hold a cow in the beam and it is abducted, then returned by parachute.
- **Landmarks.** Cows call a voice agent in several languages for IBM, 420 documents spiral up a beam for the AT&T migration, 504 laptops shut down for Exact Sciences, and 80,000 points sort themselves into clusters for the UFO sightings project.
- **Three skies.** Dawn, day or night follows your clock. The switch in the header changes it.
- **Skills with receipts.** Pick a tool to see where I used it.
- **Now page.** Latest public commit from GitHub, and the time and weather in Madison from Open-Meteo.
- **Easter egg.** Triple-click the logo.

Everything is modelled in code: no 3D assets are downloaded. The scene loads after the text, lowers its resolution on slow machines, pauses when covered, and holds still under `prefers-reduced-motion`. Without WebGL you get the same page over a painted sky.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/nathangwang.github.io/
npm run build    # type-check and build to dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Where things live

| To change | Edit |
| --- | --- |
| Jobs | `src/data/timeline.ts` |
| Press | `src/data/press.ts`, `src/components/Press.tsx` |
| Projects | `src/data/projects.ts` |
| Skills and where they were used | `src/data/skills.ts` |
| Chat answers | `src/data/kb.json`, `src/lib/intent.ts` |
| Reading and music on the Now page | `src/data/now.ts` |
| Resume | `public/nathan-wang-resume.pdf` |
| Camera stops and landmarks | `src/scene/stops.ts` |
| Colours of the scene / the page | `src/scene/palettes.ts` / `src/index.css` |
| Beam physics and camera | `src/scene/world.ts` |

Built with React, TypeScript, Three.js and Vite.
