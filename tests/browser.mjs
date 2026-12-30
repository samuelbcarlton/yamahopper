import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { serve } from "../scripts/serve.mjs";
import { assemblies, ids } from "../src/assemblies.ts";
import { sources } from "../src/sources.ts";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/`;

async function audit(page, view) {
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const { violations } = await window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      issues: violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
    };
  });
  assert.deepEqual(result, { overflow: 0, issues: [] }, `${view}: ${JSON.stringify(result)}`);
}

// Read the links without visiting publishers or requiring internet access.
async function references(page, selector) {
  const links = await page
    .locator(`${selector} a[data-source]`)
    .evaluateAll((nodes) =>
      nodes.map((a) => ({
        key: a.dataset.source,
        href: a.href,
        rel: a.rel,
        target: a.target,
        text: a.textContent,
      })),
    );
  for (const { key, href, rel, target, text } of links) {
    assert.equal(href, new URL(sources[key].url).href);
    assert.match(rel, /\bnoopener\b/);
    assert.equal(target, "_blank");
    assert.match(text, /opens in a new tab/);
  }
  const keys = new Set(links.map((link) => link.key));
  assert.equal(keys.size, links.length, `Duplicate reference in ${selector}`);
  return keys;
}

async function explore(page, activate) {
  await page.locator("body[data-ready]").waitFor();
  await audit(page, "Explore");
  const canvas = page.locator("canvas");
  await canvas.press("ArrowLeft");
  assert.equal(await page.getAttribute("body", "data-view"), "orbit");
  await canvas.press("Home");
  assert.equal(await page.getAttribute("body", "data-view"), "study");
  for (const name of ["profile", "left", "front", "back", "rider", "study"]) {
    await activate(`button[data-view="${name}"]`);
    assert.equal(
      await page.getAttribute('button[data-view][aria-pressed="true"]', "data-view"),
      name,
    );
  }
  await page.locator("#split").press("Enter");
  assert.equal(await page.getAttribute("#split", "aria-pressed"), "true");
  await audit(page, "Separated assemblies");
  await page.keyboard.press("Escape");
  assert.equal(await page.getAttribute("#split", "aria-pressed"), "false");

  await activate('[data-id="rear"]');
  await activate("#isolate");
  assert.equal(await page.getAttribute("#isolate", "aria-pressed"), "true");
  await audit(page, "Isolated rear wheel");
  await activate(".primary");
  await page.locator("#bookmark").waitFor();
  await activate("#bookmark");
  await page.locator(".check input").first().check();
  await activate(".breadcrumbs a:last-child");
  await page.locator("#isolate").waitFor();
  assert.equal(await page.getAttribute("#isolate", "aria-pressed"), "true");
  await activate("#clear");
}

async function maintenance(page, activate) {
  await activate('nav a[href="#maintenance"]');
  await page.locator(".tile").first().waitFor();
  await audit(page, "Maintenance");
  await page.fill("#search", "valve");
  assert.ok(await page.locator('.tile[href="#maintenance/rear"]').isVisible());
  await activate("#reset-search");
  await activate('a[href="#maintenance/rear/2"]');
  await page.locator('.topic[data-task="2"]:focus').waitFor();

  await page.reload();
  await page.locator("#bookmark").waitFor();
  assert.equal(await page.getAttribute("#bookmark", "aria-pressed"), "true");
  assert.ok(await page.locator(".check input").first().isChecked());
  await activate(".breadcrumbs a:first-child");
  await activate('[data-kind="Saved"]');
  assert.deepEqual(await page.locator(".tile").evaluateAll((nodes) => nodes.map((n) => n.hash)), [
    "#maintenance/rear",
  ]);

  for (const kind of ["Parts", "Manuals", "Videos", "Reading"]) {
    await activate(`[data-kind="${kind}"]`);
    const expected = Object.keys(sources).filter((key) => sources[key].kind === kind);
    assert.deepEqual(await references(page, "#results"), new Set(expected));
  }

  await activate('nav a[href="#explore"]');
  await page.locator("body[data-ready]").waitFor();
  for (const id of ids) {
    await activate(`[data-id="${id}"]`);
    assert.equal(await page.innerText("#guide h2"), assemblies[id].title);
    await activate(".primary");
    await page.locator("#entry").waitFor();
    assert.equal(await page.innerText(".part-name"), assemblies[id].title);
    assert.equal(await page.locator(".check input").count(), assemblies[id].topics.length);
    const keys = await references(page, "#entry");
    for (const key of assemblies[id].sources) assert.ok(keys.has(key), `${id} missing ${key}`);
    await audit(page, `Guide for ${id}`);
    await activate(".breadcrumbs a:last-child");
    await activate("#clear");
  }
}

async function history(page, activate) {
  await activate('nav a[href="#history"]');
  await page.locator(".history-sources").waitFor();
  await page
    .locator("#history img")
    .evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  assert.equal(
    await page.locator("#history figcaption", { hasText: "AI-generated illustration" }).count(),
    3,
  );
  assert.equal(await page.locator("#history a:visible").count(), 0);
  await audit(page, "History");
  const summary = page.locator(".history-sources summary");
  await summary.press("Enter");
  await page.keyboard.press("Tab");
  assert.ok(
    await page
      .locator(".history-sources a")
      .first()
      .evaluate((a) => a === document.activeElement),
  );
  const keys = await references(page, ".history-sources");
  assert.deepEqual(
    keys,
    new Set(Object.keys(sources).filter((key) => sources[key].kind === "History")),
  );
  await audit(page, "Sources and further reading");
  await summary.press("Space");
  assert.equal(await page.locator("#history a:visible").count(), 0);
}

async function fallback(page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name.startsWith("webgl") ? null : getContext.call(this, name, ...args);
    };
  });
  await page.goto(url + "#maintenance/power");
  await page.locator("#bookmark").waitFor();
  assert.ok(
    !(await page.evaluate(() =>
      performance.getEntriesByType("resource").some((r) => r.name.endsWith(".glb")),
    )),
  );
  await page.click(".breadcrumbs a:last-child");
  await page.locator("#screen.still").waitFor();
  await page.selectOption("#jump", "exhaust");
  await page.click(".primary");
  await page.locator("#entry").waitFor();
  assert.equal(await page.innerText(".part-name"), assemblies.exhaust.title);
}

let browser;
try {
  const executablePath = process.env.CHROME_PATH;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
  for (const [width, height, noWebGL] of [
    [1440, 900, false],
    [390, 844, false],
    [390, 844, true],
  ]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
      isMobile: mobile,
      hasTouch: mobile,
    });
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.route(/^https?:/, (route) => {
      const request = route.request().url();
      if (request.startsWith(url)) return route.continue();
      failures.push(`Unexpected external request to ${request}`);
      return route.abort();
    });
    if (noWebGL) {
      await fallback(page);
    } else {
      const activate = (selector) => (mobile ? page.tap(selector) : page.click(selector));
      await page.addInitScript({ path: axe });
      await page.goto(url);
      await explore(page, activate);
      await maintenance(page, activate);
      await history(page, activate);
    }
    assert.deepEqual(failures, []);
    await page.close();
    console.log(
      `Passed ${width}×${height} ${noWebGL ? "WebGL fallback" : "viewer, guides, storage, history and accessibility"}`,
    );
  }
} finally {
  server.close();
  await browser?.close();
}
