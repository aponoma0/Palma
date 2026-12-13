export async function openCamera(): Promise<MediaStream> {
  if (!window.isSecureContext)
    throw new Error("Camera access needs HTTPS or localhost.");
  if (!navigator.mediaDevices?.getUserMedia)
    throw new Error(
      "This browser does not support camera access. Try a current browser.",
    );
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 960 },
        height: { ideal: 720 },
      },
      audio: false,
    });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    console.warn("[palma] camera unavailable", name);
    if (name === "NotAllowedError")
      throw new Error(
        "Camera permission denied. Allow camera access in your browser settings, then retry.",
      );
    if (name === "NotFoundError")
      throw new Error("No camera found. Connect a camera and retry.");
    throw new Error(
      "Camera unavailable. Close other camera applications and retry.",
    );
  }
}
export function stopCamera(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}
