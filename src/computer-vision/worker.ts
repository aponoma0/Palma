import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import type { HandLandmarker as HandLandmarkerType } from "@mediapipe/tasks-vision";
let model: HandLandmarkerType;
const base = new URL("../", self.location.href).href;
self.onmessage = async (e: MessageEvent) => {
  try {
    if (e.data.type === "init") {
      const files = await FilesetResolver.forVisionTasks(`${base}wasm`);
      model = await HandLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: `${base}models/hand_landmarker.task`,
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });
      self.postMessage({ type: "ready" });
    } else if (e.data.type === "frame") {
      const frame: ImageBitmap = e.data.frame;
      try {
        self.postMessage({
          type: "result",
          result: model.detectForVideo(frame, e.data.time),
          time: e.data.time,
        });
      } finally {
        frame.close();
      }
    }
  } catch {
    self.postMessage({ type: "error" });
  }
};
