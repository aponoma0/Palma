import { useCallback, useEffect, useRef, useState } from "react";
import { VisionEngine } from "../computer-vision/engine";
import { openCamera, stopCamera } from "../computer-vision/camera";
import { renderHand } from "../computer-vision/render";
import {
  jointAngles,
  MovementAnalyzer,
  openness,
} from "../biomechanics/analysis";
import { SessionRecorder } from "./session";
import type { MovementState, Point } from "../types";
export type Phase =
  "idle" | "loading" | "ready" | "running" | "paused" | "error" | "completed";
export function useHandSession() {
  const videoRef = useRef<HTMLVideoElement>(null),
    canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<VisionEngine | null>(null),
    stream = useRef<MediaStream | null>(null),
    raf = useRef(0),
    generation = useRef(0),
    phaseRef = useRef<Phase>("idle");
  const analyser = useRef(new MovementAnalyzer()),
    recorder = useRef(new SessionRecorder());
  const [phase, setPhaseState] = useState<Phase>("idle"),
    [error, setError] = useState(""),
    [status, setStatus] = useState("Camera off");
  const [metrics, setMetrics] = useState({
    state: "unavailable" as MovementState,
    openness: null as number | null,
    angles: null as number[] | null,
    hand: "",
    reps: 0,
    ms: 0,
    tracked: 0,
  });
  const changePhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const stop = useCallback(() => {
    generation.current++;
    cancelAnimationFrame(raf.current);
    stopCamera(stream.current);
    stream.current = null;
    engine.current?.close();
    engine.current = null;
    analyser.current.reset();
    if (videoRef.current) videoRef.current.srcObject = null;
    const c = canvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
  }, []);
  const pause = useCallback(() => {
    if (phaseRef.current === "running")
      recorder.current.pause(performance.now());
    stop();
    phaseRef.current = "paused";
    setPhaseState("paused");
    setStatus("Session paused");
    setMetrics((m) => ({
      ...m,
      state: "unavailable",
      angles: null,
      openness: null,
      hand: "",
      ms: recorder.current.durationMs,
    }));
  }, [stop]);
  useEffect(() => {
    const hide = () => {
      if (
        document.hidden &&
        ["loading", "ready", "running"].includes(phaseRef.current)
      )
        pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [pause, stop]);
  async function startCamera(resume = false) {
    stop();
    const token = generation.current;
    changePhase("loading");
    setError("");
    setStatus("Requesting camera");
    try {
      const media = await openCamera();
      if (token !== generation.current) {
        stopCamera(media);
        return;
      }
      stream.current = media;
      media.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (token === generation.current) {
          pause();
          setError("Camera disconnected. Reconnect it and resume.");
        }
      });
      const video = videoRef.current;
      if (!video) throw new Error("Camera preview unavailable.");
      video.srcObject = media;
      await video.play();
      if (token !== generation.current) return;
      setStatus("Loading hand model");
      const nextEngine = new VisionEngine();
      engine.current = nextEngine;
      await nextEngine.init();
      if (token !== generation.current) {
        nextEngine.close();
        return;
      }
      changePhase(resume ? "running" : "ready");
      if (resume) recorder.current.begin(performance.now());
      setStatus("Show one hand");
      console.info("[palma] camera ready");
      let lastFrame = -1,
        lastInference = 0,
        busy = false,
        seen = false,
        lastUi = 0;
      let interval = 50;
      const trail: Point[] = [];
      const loop = (now: number) => {
        if (token !== generation.current) return;
        raf.current = requestAnimationFrame(loop);
        if (
          busy ||
          video.readyState < 2 ||
          video.currentTime === lastFrame ||
          now - lastInference < interval
        )
          return;
        busy = true;
        lastFrame = video.currentTime;
        lastInference = now;
        void nextEngine
          .detect(video, now)
          .then((result) => {
            if (token !== generation.current) return;
            const landmarks = result.landmarks[0] ?? [];
            const angles = jointAngles(result.worldLandmarks[0] ?? []);
            const hand = result.handedness[0]?.[0]?.categoryName ?? "";
            const raw = angles ? openness(angles) : null;
            const tracked = landmarks.length === 21 && raw !== null;
            const motion = analyser.current.update(
              tracked ? raw : null,
              now,
              hand,
            );
            if (tracked) {
              trail.push(landmarks[0]);
              if (trail.length > 60) trail.shift();
            } else trail.length = 0;
            if (canvasRef.current)
              renderHand(
                canvasRef.current,
                tracked ? landmarks : [],
                video.videoWidth,
                video.videoHeight,
                trail,
              );
            if (phaseRef.current === "running")
              recorder.current.tick(
                now,
                tracked,
                motion.value,
                angles,
                motion.repetition,
              );
            setStatus(
              tracked
                ? "Active tracking"
                : seen
                  ? "Tracking lost — bring your hand into view"
                  : "Hand not detected — show one hand",
            );
            if (tracked) seen = true;
            if (now - lastUi > 100) {
              lastUi = now;
              setMetrics({
                state: motion.state,
                openness: motion.value,
                angles: tracked ? angles : null,
                hand: tracked ? hand : "",
                reps: recorder.current.repetitions.length,
                ms: recorder.current.durationMs,
                tracked: recorder.current.trackedMs,
              });
            }
            interval = Math.max(
              50,
              Math.min(200, (performance.now() - now) * 1.3),
            );
          })
          .catch(() => {
            if (token !== generation.current) return;
            if (phaseRef.current === "running")
              recorder.current.pause(performance.now());
            stop();
            changePhase("error");
            setError(
              "Hand tracking could not continue. Retry the camera to reload the model.",
            );
            console.warn("[palma] inference failed");
          })
          .finally(() => {
            busy = false;
          });
      };
      raf.current = requestAnimationFrame(loop);
    } catch (e) {
      if (token !== generation.current) return;
      stop();
      changePhase("error");
      setStatus("Camera unavailable");
      setError(e instanceof Error ? e.message : "Could not start camera.");
      console.warn("[palma] camera or model startup failed");
    }
  }
  function start() {
    if (phaseRef.current !== "ready") return;
    analyser.current.reset();
    recorder.current.begin(performance.now());
    changePhase("running");
    console.info("[palma] session started");
  }
  function reset() {
    stop();
    recorder.current.reset();
    changePhase("idle");
    setStatus("Camera off");
    setError("");
    setMetrics({
      state: "unavailable",
      openness: null,
      angles: null,
      hand: "",
      reps: 0,
      ms: 0,
      tracked: 0,
    });
    console.info("[palma] session reset");
  }
  function finish() {
    if (phaseRef.current === "running")
      recorder.current.pause(performance.now());
    const summary = recorder.current.summary();
    const plot = [...recorder.current.points];
    stop();
    changePhase("completed");
    console.info("[palma] session completed");
    return { summary, plot };
  }
  return {
    videoRef,
    canvasRef,
    phase,
    error,
    status,
    metrics,
    startCamera,
    start,
    pause,
    reset,
    finish,
  };
}
