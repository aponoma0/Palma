import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const model = await readFile("public/models/hand_landmarker.task");
if (
  createHash("sha256").update(model).digest("hex") !==
  "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1"
)
  throw new Error("The local hand model is missing or incomplete.");
const files = await readdir("public/wasm");
if (
  !files.includes("vision_wasm_internal.wasm") ||
  !files.includes("vision_wasm_internal.js")
)
  throw new Error("MediaPipe WASM assets missing. Run npm install.");
console.info(
  "Local model and WASM assets verified. Model SHA-256:",
  createHash("sha256").update(model).digest("hex"),
);

await readFile("public/worker/hand-worker.js");
