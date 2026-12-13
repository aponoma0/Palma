import type {
  HandLandmarker,
  HandLandmarkerResult,
} from "@mediapipe/tasks-vision";
import { loadModel } from "./model";
export class VisionEngine {
  private worker: Worker | null = null;
  private model: HandLandmarker | null = null;
  private disposed = false;
  private initTimer: ReturnType<typeof setTimeout> | null = null;
  private cancelInit: (() => void) | null = null;
  private pending: ((result: HandLandmarkerResult) => void) | null = null;
  private reject: ((error: Error) => void) | null = null;
  async init() {
    if (
      typeof Worker !== "undefined" &&
      typeof createImageBitmap === "function" &&
      typeof OffscreenCanvas !== "undefined"
    ) {
      try {
        await new Promise<void>((resolve, reject) => {
          this.worker = new Worker(`${import.meta.env.BASE_URL}worker/hand-worker.js`);
          this.cancelInit = () => reject(new Error("disposed"));
          this.initTimer = setTimeout(
            () => reject(new Error("worker timeout")),
            20000,
          );
          this.worker.onerror = () => {
            if (this.initTimer) clearTimeout(this.initTimer);
            this.initTimer = null;
            reject(new Error("worker failed"));
            this.reject?.(new Error("inference failed"));
          };
          this.worker.onmessage = (e) => {
            if (e.data.type === "ready") {
              if (this.initTimer) clearTimeout(this.initTimer);
              this.initTimer = null;
              resolve();
            } else if (e.data.type === "result") {
              this.pending?.(e.data.result);
              this.pending = null;
              this.reject = null;
            } else {
              if (this.initTimer) clearTimeout(this.initTimer);
              this.initTimer = null;
              reject(new Error("worker failed"));
              this.reject?.(new Error("inference failed"));
            }
          };
          this.worker.postMessage({ type: "init" });
        });
        this.cancelInit = null;
        if (this.disposed) this.close();
        else console.info("[palma] worker inference ready");
        return;
      } catch {
        this.cancelInit = null;
        if (this.initTimer) clearTimeout(this.initTimer);
        this.initTimer = null;
        this.worker?.terminate();
        this.worker = null;
        console.info("[palma] using compatible inference mode");
      }
    }
    if (this.disposed) return;
    this.model = await loadModel();
    if (this.disposed) this.close();
  }
  async detect(
    video: HTMLVideoElement | HTMLCanvasElement,
    time: number,
  ): Promise<HandLandmarkerResult> {
    if (this.disposed) throw new Error("disposed");
    if (this.worker) {
      const frame = await createImageBitmap(video);
      if (this.disposed) {
        frame.close();
        throw new Error("disposed");
      }
      return new Promise((resolve, reject) => {
        this.pending = resolve;
        this.reject = reject;
        this.worker!.postMessage({ type: "frame", frame, time }, [frame]);
      });
    }
    if (!this.model) throw new Error("not ready");
    return this.model.detectForVideo(video, time);
  }
  close() {
    this.disposed = true;
    if (this.initTimer) clearTimeout(this.initTimer);
    this.initTimer = null;
    this.cancelInit?.();
    this.cancelInit = null;
    this.worker?.terminate();
    this.worker = null;
    this.model?.close();
    this.model = null;
    this.reject?.(new Error("disposed"));
    this.reject = null;
    this.pending = null;
  }
}
