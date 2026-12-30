import { mkdir, writeFile } from 'node:fs/promises';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import validator from 'gltf-validator';
import { createBike } from './bike.js';
import { shade } from './occlusion.js';
import { detail } from './textures.js';
import { pack } from './compact.js';

// Three's browser exporter reads the binary geometry through FileReader.
// Node's Blob already provides the only conversion used by this export.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

async function validate(bytes, stage) {
  const { info, issues } = await validator.validateBytes(bytes);
  if (issues.numErrors) {
    throw new Error(`${stage} failed validation\n${JSON.stringify(issues.messages, null, 2)}`);
  }
  if (issues.numWarnings) console.warn(issues.messages);
  console.log(
    `${stage} · ${bytes.length} bytes · ${info.totalTriangleCount} triangles · ${issues.numWarnings} warnings`,
  );
}

const bike = createBike();
shade(bike);
const geometry = await new GLTFExporter().parseAsync(bike, { binary: true });
const textured = await detail(geometry);
await validate(textured, 'Textured model');
const compact = await pack(textured);
await validate(compact, 'Quantized model');

// Keep the published GLB intact until a regenerated model has been reviewed.
const output = new URL('../build/', import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(new URL('yamahopper.glb', output), compact);
console.log('Wrote build/yamahopper.glb');
