import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { openCamera, stopCamera } from "../computer-vision/camera";
import { useHandSession } from "../features/useHandSession";
const mocks = vi.hoisted(() => ({
  init: vi.fn(),
  detect: vi.fn(),
  close: vi.fn(),
}));
vi.mock("../computer-vision/engine", () => ({
  VisionEngine: class {
    init = mocks.init;
    detect = mocks.detect;
    close = mocks.close;
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.init.mockResolvedValue(undefined);
  mocks.detect.mockResolvedValue({
    landmarks: [],
    worldLandmarks: [],
    handedness: [],
  });
  Object.defineProperty(window, "isSecureContext", {
    value: true,
    configurable: true,
  });
});
function cameraMock() {
  const stop = vi.fn();
  const media = {
    getTracks: () => [{ stop }],
    getVideoTracks: () => [{ addEventListener: vi.fn() }],
  } as unknown as MediaStream;
  const get = vi.fn().mockResolvedValue(media);
  Object.defineProperty(navigator, "mediaDevices", {
    value: { getUserMedia: get },
    configurable: true,
  });
  return { stop, media, get };
}
describe("camera lifecycle", () => {
  it("requests video only and stops every track", async () => {
    const { get, stop, media } = cameraMock();
    expect(await openCamera()).toBe(media);
    expect(get).toHaveBeenCalledWith(
      expect.objectContaining({
        audio: false,
        video: expect.objectContaining({ facingMode: "user" }),
      }),
    );
    stopCamera(media);
    expect(stop).toHaveBeenCalledTimes(1);
  });
  it("explains permission denial and insecure contexts", async () => {
    const { get } = cameraMock();
    get.mockRejectedValue(new DOMException("denied", "NotAllowedError"));
    await expect(openCamera()).rejects.toThrow("permission denied");
    Object.defineProperty(window, "isSecureContext", {
      value: false,
      configurable: true,
    });
    await expect(openCamera()).rejects.toThrow("HTTPS or localhost");
  });
  it("does not request a camera before interaction; handles start, pause, resume, finish and cleanup", async () => {
    const { get, stop } = cameraMock();
    const { result, unmount } = renderHook(() => useHandSession());
    const video = document.createElement("video");
    vi.spyOn(video, "play").mockResolvedValue();
    Object.defineProperty(result.current.videoRef, "current", {
      value: video,
      writable: true,
    });
    expect(get).not.toHaveBeenCalled();
    await act(async () => result.current.startCamera());
    expect(result.current.phase).toBe("ready");
    act(() => result.current.start());
    expect(result.current.phase).toBe("running");
    act(() => result.current.pause());
    expect(result.current.phase).toBe("paused");
    expect(stop).toHaveBeenCalled();
    await act(async () => result.current.startCamera(true));
    expect(result.current.phase).toBe("running");
    act(() => {
      const { summary } = result.current.finish();
      expect(summary.source).toBe("live");
    });
    expect(result.current.phase).toBe("completed");
    unmount();
    expect(mocks.close).toHaveBeenCalled();
  });
  it("releases the camera when model loading fails", async () => {
    const { stop } = cameraMock();
    mocks.init.mockRejectedValueOnce(new Error("Model unavailable"));
    const { result } = renderHook(() => useHandSession());
    const video = document.createElement("video");
    vi.spyOn(video, "play").mockResolvedValue();
    Object.defineProperty(result.current.videoRef, "current", {
      value: video,
      writable: true,
    });
    await act(async () => result.current.startCamera());
    expect(result.current.phase).toBe("error");
    expect(result.current.error).toContain("Model unavailable");
    expect(stop).toHaveBeenCalled();
  });
  it("releases a late camera permission result after unmount", async () => {
    const { get, media, stop } = cameraMock();
    let resolve!: (s: MediaStream) => void;
    get.mockReturnValue(
      new Promise<MediaStream>((r) => {
        resolve = r;
      }),
    );
    const { result, unmount } = renderHook(() => useHandSession());
    let startup!: Promise<void>;
    act(() => {
      startup = result.current.startCamera();
    });
    unmount();
    await act(async () => {
      resolve(media);
      await startup;
    });
    expect(stop).toHaveBeenCalled();
  });
  it("surfaces permission denial without trying to load a model", async () => {
    const { get } = cameraMock();
    get.mockRejectedValue(new DOMException("denied", "NotAllowedError"));
    const { result } = renderHook(() => useHandSession());
    await act(async () => result.current.startCamera());
    await waitFor(() => expect(result.current.phase).toBe("error"));
    expect(result.current.error).toContain("permission denied");
    expect(mocks.init).not.toHaveBeenCalled();
  });
});
it("reset invalidates a pending camera request and stops the late stream", async () => {
  const { get, media, stop } = cameraMock();
  let resolve!: (s: MediaStream) => void;
  get.mockReturnValue(
    new Promise<MediaStream>((r) => {
      resolve = r;
    }),
  );
  const { result } = renderHook(() => useHandSession());
  let startup!: Promise<void>;
  act(() => {
    startup = result.current.startCamera();
  });
  expect(result.current.phase).toBe("loading");
  act(() => result.current.reset());
  expect(result.current.phase).toBe("idle");
  await act(async () => {
    resolve(media);
    await startup;
  });
  expect(stop).toHaveBeenCalled();
  expect(result.current.phase).toBe("idle");
});
it("pauses and releases the camera when the page is hidden", async () => {
  const { stop } = cameraMock();
  const { result } = renderHook(() => useHandSession());
  const video = document.createElement("video");
  vi.spyOn(video, "play").mockResolvedValue();
  Object.defineProperty(result.current.videoRef, "current", {
    value: video,
    writable: true,
  });
  await act(async () => result.current.startCamera());
  act(() => result.current.start());
  Object.defineProperty(document, "hidden", {
    value: true,
    configurable: true,
  });
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(result.current.phase).toBe("paused");
  expect(stop).toHaveBeenCalled();
  Object.defineProperty(document, "hidden", {
    value: false,
    configurable: true,
  });
});
