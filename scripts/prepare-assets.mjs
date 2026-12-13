import { cp, mkdir, access } from "node:fs/promises";
await mkdir("public/wasm", { recursive: true });
await cp("node_modules/@mediapipe/tasks-vision/wasm", "public/wasm", {
  recursive: true,
});
try {
  await access("public/models/hand_landmarker.task");
} catch {
  console.warn("Hand model missing. See README for the pinned model download.");
}

const { build } = await import("esbuild");
await build({
  entryPoints: ["src/computer-vision/worker.ts"],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  outfile: "public/worker/hand-worker.js",
  minify: true,
});
