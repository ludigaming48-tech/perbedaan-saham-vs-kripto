// v2.4 test frames (P12 STUDY-YT6): 1 frame/shot + frame akhir tiap push-in.
// Usage (cwd = skill-repo root): REMOTION_TMP=/var/tmp/rt-v24 node scripts/test-frames-v24.mjs
// Output: ~/workspace/tutorial-aUFG_61BpZ0/output/v3fix/v24-test/ (restart-proof, BUKAN /var/tmp saja)
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const remTmp = process.env.REMOTION_TMP || "/var/tmp/rt-v24";
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;

const outDir = path.resolve("/home/hatch/workspace/tutorial-aUFG_61BpZ0/output/v3fix/v24-test");
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable =
  "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };
const inputProps = { post: { dpr: 0.5 } };

// [frame, label] — P12: 1 frame/shot + akhir push-in + momen kunci v2.4
const FRAMES = [
  [0, "S1a-hook-f0"],
  [17, "S1b-hero1-start"],
  [35, "S1b-hero1"],
  [53, "S1-end"],
  [80, "S2-nik"],
  [200, "S3c-twoshot"],
  [270, "S4b-twoshot"],
  [306, "S5a-ots-badge"],
  [355, "S5b-hero2"],
  [480, "S6b-twoshot"],
  [550, "S7a-kevin"],
  [670, "S8a-wide"],
  [770, "S8c-glide"],
  [830, "S9a-monitor"],
  [950, "S9c-lompat"],
  [1050, "S10b-hero3"],
  [1100, "S10c-kevin-cu"],
  [1250, "S11b-hero4"],
  [1320, "S11d-table"],
  [1600, "S13b-hero5"],
  [1700, "S13d-ecu-takut"],
  [1830, "S14b-twoshot"],
  [2000, "S15b-budi-cu"],
  [2085, "S16-badge-komen"],
  [2105, "S16b-craneout"],
  [2115, "S16-akhir-disclaimer"],
];

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});
console.log("Selecting composition DemoShort...");
const composition = await selectComposition({
  serveUrl,
  id: "DemoShort",
  browserExecutable,
  chromiumOptions,
  inputProps,
});

for (const [f, label] of FRAMES) {
  const t0 = Date.now();
  await renderFrames({
    composition,
    serveUrl,
    outputDir: outDir,
    imageFormat: "jpeg",
    jpegQuality: 85,
    concurrency: 1,
    frameRange: [f, f],
    browserExecutable,
    chromiumOptions,
    inputProps,
    timeoutInMilliseconds: 600000,
  });
  console.log(`frame ${f} (${label}) done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
console.log("ALL TEST FRAMES DONE");
