// OURS (not part of the template demo): render frames to disk with
// @remotion/renderer renderFrames, instead of renderMedia's live FFmpeg
// shared-memory pipe, which fails on this VM:
//   - full run (concurrency 2): "Could not take a screenshot because Google
//     Chrome ran out of memory or disk space" after ~59 min, 0 frames.
//   - 30-frame test (concurrency 1): "FFmpeg closed its Remotion
//     shared-memory ACK pipe with 1 frame(s) pending" after ~7.6 min.
// renderStill (same Chrome/screenshot path) works reliably 5/5, so frames
// are rendered to disk here and encoded afterwards with system ffmpeg.
// The demo composition, story, camera and look are NOT changed.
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
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable =
  process.env.CHROME_EXECUTABLE ||
  "/home/hatch/workspace/tutorial-aUFG_61BpZ0/skill-repo/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/linux64/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: process.env.REMOTION_GL || "swangle", flags: { "enable-unsafe-swiftshader": true } };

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
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, progress }) => {
    if (renderedFrames % 10 === 0 || progress === 1) {
      const el = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`Progress: ${(progress * 100).toFixed(1)}% (rendered ${renderedFrames}/${composition.durationInFrames}, ${el}s elapsed)`);
    }
  },
});
console.log(`Frames done in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
