// OURS (not part of the template demo): render frames to disk with
// @remotion/renderer renderFrames — same as scripts/render-frames.mjs,
// PLUS argv[5] = JSON inputProps, passed to selectComposition + renderFrames.
// Used for speedup tests via the composition's built-in post toggles
// (Bridge.tsx toggles(): getInputProps().post {ink,lens,pre,bloom,grade,grain}
// and post.dpr) — NO demo source is modified.
// Usage: node scripts/render-frames-fast.mjs <compId> <outDir> <frameRange> [inputPropsJson]
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const remTmp = process.env.REMOTION_TMP || "/home/hatch/workspace/tutorial-aUFG_61BpZ0/remotion-tmp";
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;

const compId = process.argv[2] || "DemoShort";
const outDir = path.resolve(process.argv[3] || "out/demo/frames");
const frameRange = process.argv[4] ? process.argv[4].split("-").map(Number) : undefined;
const inputProps = process.argv[5] ? JSON.parse(process.argv[5]) : {};
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable =
  process.env.CHROME_EXECUTABLE ||
  "/home/hatch/workspace/tutorial-aUFG_61BpZ0/skill-repo/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/linux64/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };

console.log(`inputProps: ${JSON.stringify(inputProps)}`);
console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log(`Selecting composition ${compId}...`);
const composition = await selectComposition({
  serveUrl,
  id: compId,
  browserExecutable,
  chromiumOptions,
  inputProps,
});

const t0 = Date.now();
console.log(`Rendering frames ${compId} ${frameRange ? frameRange[0] + ".." + frameRange[1] : "all"} -> ${outDir} ...`);
await renderFrames({
  composition,
  serveUrl,
  outputDir: outDir,
  imageFormat: "jpeg",
  jpegQuality: 85,
  concurrency: 1,
  frameRange,
  browserExecutable,
  chromiumOptions,
  inputProps,
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, progress }) => {
    if (renderedFrames % 10 === 0 || progress === 1) {
      const el = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`Progress: ${(progress * 100).toFixed(1)}% (rendered ${renderedFrames}/${composition.durationInFrames}, ${el}s elapsed)`);
    }
  },
});
console.log(`Frames done in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
