import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const remTmp = process.env.REMOTION_TMP || "D:/remotion-tmp";
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;

const outputLocation = path.resolve(process.argv[2] || "out/demo/Demo_Video_Final.mp4");
const frameRange = process.argv[3] ? process.argv[3].split("-").map(Number) : undefined;
if (frameRange) console.log(`Frame range override: ${frameRange[0]}..${frameRange[1]}`);
fs.mkdirSync(path.dirname(outputLocation), { recursive: true });

const browserExecutable = "/home/hatch/workspace/tutorial-aUFG_61BpZ0/skill-repo/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/linux64/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };

console.log("Bundling DemoShort with Remotion...");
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
});

const t0 = Date.now();
console.log(`Rendering full 3D video (${composition.durationInFrames} frames = ${(composition.durationInFrames/30).toFixed(1)}s) -> ${outputLocation}...`);
await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
  crf: 18,
  concurrency: 1,
  browserExecutable,
  chromiumOptions,
  frameRange,
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, encodedFrames, progress }) => {
    if (renderedFrames % 10 === 0 || progress === 1) {
      console.log(`Progress: ${(progress * 100).toFixed(1)}% (rendered ${renderedFrames}/${composition.durationInFrames}, encoded ${encodedFrames})`);
    }
  },
});

console.log(`Full video render completed in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outputLocation}`);
