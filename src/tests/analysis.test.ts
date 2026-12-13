import { describe, it, expect } from "vitest";
import {
  angle,
  jointAngles,
  openness,
  classify,
  MovementAnalyzer,
} from "../biomechanics/analysis";
import { SessionRecorder, availability } from "../features/session";
import type { Point } from "../types";
const p = (x: number, y: number, z = 0): Point => ({ x, y, z });
describe("angle and openness calculations", () => {
  it("calculates right, straight and coincident-direction angles", () => {
    expect(angle(p(1, 0), p(0, 0), p(0, 1))).toBeCloseTo(90);
    expect(angle(p(-1, 0), p(0, 0), p(1, 0))).toBeCloseTo(180);
    expect(angle(p(1, 0), p(0, 0), p(2, 0))).toBeCloseTo(0);
  });
  it("rejects degenerate and non-finite landmarks", () => {
    expect(angle(p(0, 0), p(0, 0), p(1, 1))).toBeNull();
    expect(angle(undefined, p(0, 0), p(1, 1))).toBeNull();
    expect(angle(p(Infinity, 0), p(0, 0), p(1, 1))).toBeNull();
    expect(jointAngles([])).toBeNull();
    expect(jointAngles(Array(21).fill(p(0, 0)))).toBeNull();
  });
  it("extracts five valid joint angles", () => {
    const points = Array.from({ length: 21 }, (_, i) => p(i, 0));
    expect(jointAngles(points)).toEqual([180, 180, 180, 180, 180]);
  });
  it("normalises openness without using thumb angle", () => {
    expect(openness([0, 170, 170, 170, 170])).toBe(1);
    expect(openness([180, 60, 60, 60, 60])).toBe(0);
    expect(openness([100, 115, 115, 115, 115])).toBe(0.5);
    expect(openness([0, 0, 0, 0, 0])).toBe(0);
    expect(openness([NaN, 90, 90, 90, 90])).toBeNull();
    expect(openness([90])).toBeNull();
  });
  it("classifies with separated thresholds", () => {
    expect(classify(0.8)).toBe("open");
    expect(classify(0.2)).toBe("closed");
    expect(classify(0.5)).toBe("transition");
    expect(classify(null)).toBe("unavailable");
  });
});
describe("temporal movement state machine", () => {
  function feed(
    a: MovementAnalyzer,
    value: number | null,
    start: number,
    end: number,
    hand = "Left",
  ) {
    let count = 0;
    for (let t = start; t <= end; t += 50)
      if (a.update(value, t, hand).repetition) count++;
    return count;
  }
  it("requires dwell and a full open closed open sequence", () => {
    const a = new MovementAnalyzer();
    expect(a.update(1, 0, "Left").state).toBe("unavailable");
    expect(feed(a, 1, 50, 400)).toBe(0);
    expect(a.state).toBe("open");
    expect(feed(a, 0, 450, 900)).toBe(0);
    expect(feed(a, 1, 950, 1400)).toBe(1);
    expect(feed(a, 1, 1450, 2000)).toBe(0);
  });
  it("does not count starting closed or noisy threshold changes", () => {
    const a = new MovementAnalyzer();
    feed(a, 0, 0, 400);
    expect(feed(a, 1, 450, 900)).toBe(0);
    for (let t = 950; t < 2000; t += 50)
      expect(a.update(t % 100 ? 0.6 : 0.4, t, "Left").repetition).toBe(false);
  });
  it("discards partial cycles across explicit tracking loss", () => {
    const a = new MovementAnalyzer();
    feed(a, 1, 0, 400);
    feed(a, 0, 450, 900);
    a.update(null, 950, "");
    expect(feed(a, 1, 1000, 1500)).toBe(0);
  });
  it("discards partial cycles across frame gaps and hand changes", () => {
    for (const scenario of ["gap", "hand"]) {
      const a = new MovementAnalyzer();
      feed(a, 1, 0, 400);
      feed(a, 0, 450, 900);
      expect(
        feed(
          a,
          1,
          scenario === "gap" ? 1300 : 950,
          1800,
          scenario === "hand" ? "Right" : "Left",
        ),
      ).toBe(0);
    }
  });
  it("reset clears smoothing and incomplete repetitions", () => {
    const a = new MovementAnalyzer();
    feed(a, 1, 0, 400);
    feed(a, 0, 450, 900);
    a.reset();
    expect(a.value).toBeNull();
    expect(a.state).toBe("unavailable");
    expect(feed(a, 1, 1000, 1500)).toBe(0);
  });
});
describe("session aggregates", () => {
  it("excludes pause duration and computes time-based tracking availability", () => {
    const r = new SessionRecorder();
    r.begin(0);
    r.tick(100, true, 0.2, [100, 110, 120, 130, 140]);
    r.tick(200, true, 0.8, [120, 130, 140, 150, 160], true);
    r.pause(300);
    r.begin(10000);
    r.tick(10100, false, null, null);
    const s = r.summary();
    expect(s.durationMs).toBe(400);
    expect(s.trackedMs).toBe(100);
    expect(availability(s)).toBe(25);
    expect(s.repetitions).toBe(1);
    expect(s.repetitionTimes).toEqual([200]);
    expect(s.opennessMin).toBe(0.2);
    expect(s.opennessMax).toBe(0.8);
    expect(s.averageAngles).toEqual([110, 120, 130, 140, 150]);
    expect(s).not.toHaveProperty("landmarks");
    expect(s).not.toHaveProperty("points");
  });
  it("counts gaps as unavailable and never creates fake movement values", () => {
    const r = new SessionRecorder();
    r.begin(0);
    r.tick(100, true, 0.5, null);
    r.tick(2100, true, 0.8, null);
    expect(r.trackedMs).toBe(250);
    expect(r.summary().durationMs).toBe(2100);
    r.reset();
    expect(r.summary()).toMatchObject({
      durationMs: 0,
      trackedMs: 0,
      repetitions: 0,
      opennessMin: null,
      opennessMax: null,
      averageAngles: null,
    });
    expect(r.points).toEqual([]);
  });
});
