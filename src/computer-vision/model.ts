import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
export async function loadModel() {
  const files = await FilesetResolver.forVisionTasks(`${import.meta.env.BASE_URL}wasm`);
  return HandLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: `${import.meta.env.BASE_URL}models/hand_landmarker.task`,
      delegate: "CPU",
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.6,
  });
}
