# Credits and reuse

## Code

Samuel Carlton’s application, viewer, procedural generator, build scripts and tests are available under the [MIT License](LICENSE). That license covers the code that creates a model. The following terms cover the published assets.

## Original material

The original model, embedded texture artwork, rendered views, screenshot, guide text and historical writing are available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) to the extent I hold rights in them. Credit **Samuel Carlton**, link to [Yamahopper](https://github.com/samuelbcarlton/yamahopper) and the license, and indicate changes. The same terms apply to my contributions to the historical illustrations where copyright applies.

The coastal rider (`coast.webp`), market (`market.webp`) and campus (`campus.webp`) are contemporary AI-generated illustrations. They interpret the history and are labeled in the [timeline](src/story.ts). The 1987 view is a render of the procedural model.

Yamaha names and marks identify the motorcycle. No affiliation, endorsement or trademark rights are implied. The [reference registry](src/sources.ts) credits external publishers and distinguishes exact model listings, related machines and general material. Linked manuals, catalogs, advertisements, video and photography remain with their respective rights holders. This repository includes no copies of them.

## Distributed dependencies

- Three.js and its loaders and controls are bundled into the browser script. Keep the [Three.js MIT notice](public/Three.txt) with distributions.
- Newsreader and Source Sans 3 are distributed under the SIL Open Font License 1.1. Keep the [Newsreader notice](public/newsreader-license.txt) and [Source Sans 3 notice](public/source-sans-3-license.txt) with their fonts. The Source Sans 3 font also carries the notice “© 2023 Adobe (http://www.adobe.com/), with Reserved Font Name ‘Source’” in addition to the earlier Adobe notice in the license file.
- The generator and tests use glTF Transform, Sharp, glTF Validator, TypeScript, esbuild, Playwright Core and axe-core as development tools. Their packages retain their own licenses.

The static build includes the Three.js and font notices, this file and the [code license](LICENSE). Keep them with the site when redistributing it.
