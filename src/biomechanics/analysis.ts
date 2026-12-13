import type { Point, MovementState } from "../types";
export const THRESHOLDS = {
  open: 0.75,
  closed: 0.3,
  dwell: 150,
  minimumCycle: 600,
  gap: 250,
  smoothingMs: 100,
};
const valid = (p?: Point) => p && [p.x, p.y, p.z].every(Number.isFinite);
export function angle(a?: Point, b?: Point, c?: Point): number | null {
  if (!valid(a) || !valid(b) || !valid(c)) return null;
  const u = [a!.x - b!.x, a!.y - b!.y, a!.z - b!.z],
    v = [c!.x - b!.x, c!.y - b!.y, c!.z - b!.z];
  const denominator = Math.hypot(...u) * Math.hypot(...v);
  return denominator < 1e-10
    ? null
    : (Math.acos(
        Math.max(
          -1,
          Math.min(1, u.reduce((s, n, i) => s + n * v[i], 0) / denominator),
        ),
      ) *
        180) /
        Math.PI;
}
export function jointAngles(points: Point[]): number[] | null {
  if (points.length !== 21 || !points.every(valid)) return null;
  const values = [
    [2, 3, 4],
    [5, 6, 7],
    [9, 10, 11],
    [13, 14, 15],
    [17, 18, 19],
  ].map(([a, b, c]) => angle(points[a], points[b], points[c]));
  return values.some((v) => v === null) ? null : (values as number[]);
}
export function openness(angles: number[]): number | null {
  if (
    angles.length !== 5 ||
    !angles.every((n) => Number.isFinite(n) && n >= 0 && n <= 180)
  )
    return null;
  return Math.max(
    0,
    Math.min(1, (angles.slice(1).reduce((a, b) => a + b, 0) / 4 - 60) / 110),
  );
}
export function classify(value: number | null): MovementState {
  return value === null || !Number.isFinite(value)
    ? "unavailable"
    : value >= THRESHOLDS.open
      ? "open"
      : value <= THRESHOLDS.closed
        ? "closed"
        : "transition";
}
export class MovementAnalyzer {
  state: MovementState = "unavailable";
  value: number | null = null;
  private candidate: MovementState = "unavailable";
  private since = 0;
  private previous: number | null = null;
  private hand = "";
  private phase: "idle" | "open" | "closed" = "idle";
  private started = 0;
  reset() {
    this.state = "unavailable";
    this.value = null;
    this.candidate = "unavailable";
    this.previous = null;
    this.hand = "";
    this.phase = "idle";
  }
  update(
    raw: number | null,
    time: number,
    hand: string,
  ): { state: MovementState; value: number | null; repetition: boolean } {
    if (raw === null || !Number.isFinite(raw)) {
      this.reset();
      return { state: this.state, value: null, repetition: false };
    }
    if (
      this.previous !== null &&
      (time - this.previous > THRESHOLDS.gap || hand !== this.hand)
    )
      this.reset();
    const dt =
      this.previous === null
        ? THRESHOLDS.smoothingMs
        : Math.max(0, time - this.previous);
    this.value =
      this.value === null
        ? raw
        : this.value +
          (raw - this.value) * (1 - Math.exp(-dt / THRESHOLDS.smoothingMs));
    this.previous = time;
    this.hand = hand;
    const next = classify(this.value);
    if (next !== this.candidate) {
      this.candidate = next;
      this.since = time;
    }
    let repetition = false;
    this.state = next === "transition" ? "transition" : this.state;
    if (next !== "transition" && time - this.since >= THRESHOLDS.dwell) {
      this.state = next;
      if (next === "open" && this.phase === "closed") {
        repetition = time - this.started >= THRESHOLDS.minimumCycle;
        this.phase = "open";
        this.started = time;
      } else if (next === "open" && this.phase === "idle") {
        this.phase = "open";
        this.started = time;
      } else if (next === "closed" && this.phase === "open")
        this.phase = "closed";
    }
    return { state: this.state, value: this.value, repetition };
  }
}
