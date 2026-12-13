import { cp, mkdir, access, rm } from "node:fs/promises";
await mkdir("public/wasm", { recursive: true });
for (const file of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  await cp(
    `node_modules/@mediapipe/tasks-vision/wasm/${file}`,
    `public/wasm/${file}`,
  );
}
for (const file of [
  "vision_wasm_nosimd_internal.js",
  "vision_wasm_nosimd_internal.wasm",
]) {
  await rm(`public/wasm/${file}`, { force: true });
}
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
