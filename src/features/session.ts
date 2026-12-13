import type { PlotPoint, SessionSummary } from "../types";
export class SessionRecorder {
  durationMs = 0;
  trackedMs = 0;
  repetitions: number[] = [];
  points: PlotPoint[] = [];
  private last: number | null = null;
  private previousTracked = false;
  private min: number | null = null;
  private max: number | null = null;
  private sums = [0, 0, 0, 0, 0];
  private count = 0;
  begin(time: number) {
    this.last = time;
    this.previousTracked = false;
  }
  tick(
    time: number,
    tracked: boolean,
    value: number | null,
    angles: number[] | null,
    repetition = false,
  ) {
    const dt = this.last === null ? 0 : Math.max(0, time - this.last);
    this.durationMs += dt;
    if (this.previousTracked && tracked) this.trackedMs += Math.min(dt, 250);
    this.last = time;
    this.previousTracked = tracked;
    if (tracked && value !== null) {
      this.min = this.min === null ? value : Math.min(this.min, value);
      this.max = this.max === null ? value : Math.max(this.max, value);
    }
    if (tracked && angles) {
      angles.forEach((v, i) => (this.sums[i] += v));
      this.count++;
    }
    if (repetition && tracked) this.repetitions.push(this.durationMs);
    if (
      !this.points.length ||
      this.durationMs / 1000 - this.points[this.points.length - 1].seconds >=
        0.2
    )
      this.points.push({
        seconds: Math.round(this.durationMs / 100) / 10,
        openness: tracked && value !== null ? Math.round(value * 100) : null,
      });
    if (this.points.length > 3000)
      this.points = this.points.filter((_, i) => i % 2 === 0);
  }
  pause(time: number) {
    this.tick(time, false, null, null);
    this.last = null;
    this.previousTracked = false;
  }
  reset() {
    this.durationMs = 0;
    this.trackedMs = 0;
    this.repetitions = [];
    this.points = [];
    this.last = null;
    this.previousTracked = false;
    this.min = null;
    this.max = null;
    this.sums = [0, 0, 0, 0, 0];
    this.count = 0;
  }
  summary(): SessionSummary {
    return {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      durationMs: this.durationMs,
      trackedMs: this.trackedMs,
      repetitions: this.repetitions.length,
      repetitionTimes: [...this.repetitions],
      opennessMin: this.min,
      opennessMax: this.max,
      averageAngles: this.count ? this.sums.map((n) => n / this.count) : null,
      source: "live",
      patientId: "demo-volunteer",
    };
  }
}
export const duration = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
export const availability = (s: SessionSummary) =>
  s.durationMs ? Math.round((100 * s.trackedMs) / s.durationMs) : 0;
