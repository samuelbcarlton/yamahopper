import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import validator from "gltf-validator";
import { ids } from "../src/assemblies.ts";

async function inspect(file) {
  const bytes = await readFile(file);
  const { issues, info } = await validator.validateBytes(bytes);
  assert.equal(issues.numErrors, 0, JSON.stringify(issues.messages));
  assert.equal(issues.numWarnings, 0, JSON.stringify(issues.messages));
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
  assert.deepEqual(json.nodes.flatMap((n) => n.extras?.assembly ?? []).sort(), [...ids].sort());
  assert.equal(json.images.length, 6);
  assert.ok(json.images.every((img) => Number.isInteger(img.bufferView) && !img.uri));
  assert.ok(json.buffers.every((buffer) => !buffer.uri));
  return { json, triangles: info.totalTriangleCount, bytes };
}

test("the published GLB is self-contained and identifies the nine guides", async () => {
  const model = await inspect("public/yamahopper.glb");
  assert.equal(ids.length, 9);
  assert.ok(model.triangles > 0);
});

if (process.env.npm_lifecycle_event === "test:model") {
  test("the exported scene matches the published geometry and assembly hierarchy", async (t) => {
    const reference = await inspect("public/yamahopper.glb");
    const rebuilt = await inspect("build/yamahopper.glb");
    assert.equal(rebuilt.triangles, reference.triangles);
    for (const field of ["nodes", "meshes", "accessors", "materials", "scenes"]) {
      assert.deepEqual(rebuilt.json[field], reference.json[field], field);
    }
    // Compare vertex and index data separately from platform-dependent font rasterization.
    const meshData = ({ json, bytes }) => {
      const dataStart = 28 + bytes.readUInt32LE(12);
      return json.accessors.map(({ bufferView }) => {
        const view = json.bufferViews[bufferView];
        const start = dataStart + (view.byteOffset ?? 0);
        return bytes.subarray(start, start + view.byteLength);
      });
    };
    const original = meshData(reference);
    meshData(rebuilt).forEach((chunk, i) => assert.ok(chunk.equals(original[i]), "Accessor " + i));
    t.diagnostic("Full GLB byte match on this system: " + rebuilt.bytes.equals(reference.bytes));
  });
}
