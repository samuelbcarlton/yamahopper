import { build } from "esbuild";
import { cp, rm, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = new URL("../dist/", import.meta.url);
await rm(output, { recursive: true, force: true });
await cp(new URL("../public/", import.meta.url), output, { recursive: true });
await cp(new URL("../LICENSE", import.meta.url), new URL("LICENSE", output));
const credits = await readFile(new URL("../CREDITS.md", import.meta.url), "utf8");
await writeFile(
  new URL("CREDITS.md", output),
  credits.replaceAll("](public/", "](").replaceAll("](src/", "](https://github.com/samuelbcarlton/yamahopper/blob/main/src/"),
);
await build({
  absWorkingDir: root,
  entryPoints: ["src/companion.ts"],
  bundle: true,
  format: "esm",
  minify: true,
  outfile: "dist/study.min.js",
});
console.log("Built dist/index.html");
