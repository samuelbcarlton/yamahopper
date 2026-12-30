import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { serve } from "../scripts/serve.mjs";
import { assemblies, ids, isAssembly } from "../src/assemblies.ts";
import { sources } from "../src/sources.ts";
import { story } from "../src/story.ts";

test("each assembly has an illustration, tasks and valid cross-references", async () => {
  assert.deepEqual(Object.keys(assemblies).sort(), [...ids].sort());
  for (const [key, item] of Object.entries(assemblies)) {
    assert.ok(item.caution && item.service && item.catalog, key);
    assert.ok(item.related.every((id) => isAssembly(id) && id !== key));
    assert.ok(
      item.topics.length >= 2 &&
        item.topics.every((task) => task.length === 3 && task.every(Boolean)),
    );
    assert.ok(item.sources.every((id) => Object.hasOwn(sources, id)));
    assert.equal(new Set(item.sources).size, item.sources.length);
    const image = await readFile("dist/views/" + item.image + ".webp");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});

test("the history disclosure includes each historical source once", () => {
  const references = [];
  const markup = story(
    (id) => {
      references.push(id);
      return "";
    },
    (name) => name,
  );
  assert.ok(markup.includes("Sources &amp; Further Reading"));
  const keys = Object.keys(sources).filter((id) => sources[id].kind === "History");
  assert.deepEqual(references.sort(), keys.sort());
  for (const item of Object.values(sources)) {
    const link = new URL(item.url);
    assert.equal(link.protocol, "https:");
    assert.ok(!link.username && !link.password && item.scope && item.by);
  }
});

test("the preview serves the static build only", async (t) => {
  const server = await serve(0);
  t.after(() => server.close());
  const get = (path) => fetch("http://127.0.0.1:" + server.address().port + path);
  assert.match(await (await get("/")).text(), /study\.min\.js/);
  assert.equal((await get("/study.min.js")).status, 200);
  for (const path of ["/package.json", "/src/companion.ts", "/.git/config", "/model/bike.js"]) {
    assert.equal((await get(path)).status, 404);
  }
});
