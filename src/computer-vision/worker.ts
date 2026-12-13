import { loadModel } from "./model";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
let model: HandLandmarker;
self.onmessage = async (e: MessageEvent) => {
  try {
    if (e.data.type === "init") {
      model = await loadModel();
      self.postMessage({ type: "ready" });
    } else if (e.data.type === "frame") {
      const frame: ImageBitmap = e.data.frame;
      try {
        const result = model.detectForVideo(frame, e.data.time);
        self.postMessage({ type: "result", result, time: e.data.time });
      } finally {
        frame.close();
      }
    }
  } catch {
    self.postMessage({ type: "error" });
  }
};
