// Render SATU frame DemoShort v2.4 (untuk verifikasi ulang 1 frame setelah
// perbaikan framing — tanpa menjalankan ulang 26 frame test-frames-v24.mjs).
// Usage (cwd = repo root): REMOTION_TMP=/var/tmp/rt-v24 node scripts/render-one-v24.mjs <frame> [label]
// Output: ~/workspace/tutorial-aUFG_61BpZ0/output/v3fix/v24-test/element-<frame>.jpeg
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const frame = Number(process.argv[2]);
const label = process.argv[3] || `f${frame}`;
if (!Number.isInteger(frame) || frame < 0 || frame > 2120) {
  console.error("frame harus 0..2120"); process.exit(1);
}
const remTmp = process.env.REMOTION_TMP || "/var/tmp/rt-v24";
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;
const outDir = path.resolve("/home/hatch/workspace/tutorial-aUFG_61BpZ0/output/v3fix/v24-test");
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable =
  "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };
const inputProps = { post: { dpr: 0.5 } };
console.log("Bundling...");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
console.log("Selecting composition DemoShort...");
const composition = await selectComposition({ serveUrl, id: "DemoShort", browserExecutable, inputProps });
console.log(`Rendering frame ${frame} (${label})...`);
const t0 = Date.now();
await renderFrames({
  composition, serveUrl, outputDir: outDir,
  imageFormat: "jpeg", jpegQuality: 85, concurrency: 1,
  frameRange: [frame, frame],
  browserExecutable, chromiumOptions, inputProps,
  timeoutInMilliseconds: 600000,
});
console.log(`frame ${frame} (${label}) done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(`OK -> ${path.join(outDir, `element-${frame}.jpeg`)}`);
