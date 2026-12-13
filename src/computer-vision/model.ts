import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
export async function loadModel() {
  const files = await FilesetResolver.forVisionTasks("/wasm");
  return HandLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: "/models/hand_landmarker.task",
      delegate: "CPU",
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.6,
  });
}
