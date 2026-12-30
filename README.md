# Yamahopper

[Open the owner’s companion](https://sbcarlton.com/yamahopper/index.html) · [Read the case study](https://sbcarlton.com/projects/yamahopper) · [Explore the model source](model/bike.js)

I ride a 1987 Yamaha QT50 around Charleston and do my own maintenance and repairs. When I’m looking at a part on the bike, I want to find the right drawing without having to know what Yamaha called it. I built Yamahopper so I can start with the motorcycle itself.

[![Interactive three-quarter view of the navy and cream QT50 with camera controls and the nine assembly choices](docs/explore.png)](https://sbcarlton.com/yamahopper/index.html)

## Try the rear wheel

1. [Select the rear wheel](https://sbcarlton.com/yamahopper/index.html#explore/rear). Orbit the bike, switch between six camera angles or isolate the rear wheel to examine it on its own.
2. [Open its maintenance guide](https://sbcarlton.com/yamahopper/index.html#maintenance/rear). Compare the parts drawings, check which model years each source covers, save the guide and check off an inspection item. Bookmarks and checks stay in this browser.
3. On a phone, [search Maintenance](https://sbcarlton.com/yamahopper/index.html#maintenance) by part or symptom. Entering here skips the model download. The guides also work without WebGL.

[From the Carrot to Charleston](https://sbcarlton.com/yamahopper/index.html#history) follows the bike’s history through period publications and three contemporary AI-generated illustrations.

## How it works

I used photographs of my bike to sketch the frame, seat, controls and trim. Period brochures helped check the proportions. Parts drawings and other QT50s supplied clues about surfaces hidden in my photos. The private photographs aren’t needed to build the model.

- [Geometry](model/bike.js) uses Three.js curves, swept profiles and repeated details. [Surface artwork](model/textures.js) builds six embedded maps, including the instrument face. A [42-direction lighting pass](model/occlusion.js) shades contact areas before [GLB export and quantization](model/build.js).
- Each of the nine groups carries an assembly key in glTF `extras`. When you pick a mesh, the [Three.js viewer](src/viewer.js) walks up to that group. The same key, such as `rear`, selects a [typed assembly record](src/assemblies.ts), the URL fragment and the inspection checklist.
- The [TypeScript interface](src/companion.ts) joins those records with [47 annotated references](src/sources.ts). Static HTML, CSS and an esbuild bundle run without an API or account.

## Run locally

Use Node.js 24 or 26 and npm. The [published GLB](public/yamahopper.glb) is included.

```sh
npm ci
npm run build
npm start
```

Open [localhost](http://127.0.0.1:4173/). Rebuild after editing. The static site is in `dist/`.

| Command | What it checks |
| --- | --- |
| `npm test` | TypeScript, build, guide and source references, static serving and the published model |
| `npm run test:browser` | Desktop and mobile Chrome, keyboard navigation, saved checks, external network isolation, accessibility and WebGL fallback. Install Chrome or set `CHROME_PATH` to a compatible executable. |
| `npm run test:model` | Regenerate the model, validate both export stages and compare assembly hierarchy and geometry with the published GLB |

`npm run model` writes `build/yamahopper.glb` separately. The instrument face uses a system font, so its pixels may vary by platform. [Model and release notes](docs/model.md) explain how to review a change.

## Limits and next steps

The model illustrates the exterior. Dimensions, clearances and hidden connections are estimates. Separating groups shows their arrangement and does not prescribe a removal sequence. The checklists have yet to be field-tested during repairs. Confirm procedures and part fitment against the applicable service literature.

Next I’ll measure the bike, photograph the rear hub and rack from more angles, and try the guides during actual maintenance.

## Sources and licenses

[MIT](LICENSE) covers the code. [Asset credits and terms](CREDITS.md) distinguish original content, AI-generated artwork, third-party software, fonts and external references. This is an independent owner’s project.
