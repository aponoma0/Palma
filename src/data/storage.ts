import type { ClinicData } from "../types";
import { seedData } from "./seed";
export const STORAGE_KEY = "palma:clinic:v1";
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const text = (v: unknown) => typeof v === "string";
const number = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;
const list = (v: unknown, check: (x: Record<string, unknown>) => boolean) =>
  Array.isArray(v) && v.every((x) => object(x) && check(x));
export function isClinicData(v: unknown): v is ClinicData {
  if (!object(v) || v.version !== 1) return false;
  return (
    list(
      v.patients,
      (p) =>
        text(p.id) &&
        text(p.label) &&
        ["On track", "Review needed", "New"].includes(String(p.status)) &&
        text(p.notes) &&
        typeof p.active === "boolean",
    ) &&
    list(
      v.programmes,
      (p) =>
        text(p.id) &&
        text(p.name) &&
        typeof p.archived === "boolean" &&
        list(
          p.tasks,
          (t) =>
            text(t.id) &&
            text(t.name) &&
            number(t.repetitions) &&
            text(t.instructions),
        ),
    ) &&
    list(
      v.assignments,
      (a) =>
        text(a.id) &&
        text(a.patientId) &&
        text(a.programmeId) &&
        text(a.assignedAt) &&
        number(a.targetSessions),
    ) &&
    list(
      v.sessions,
      (s) =>
        text(s.id) &&
        text(s.patientId) &&
        text(s.createdAt) &&
        Number.isFinite(Date.parse(String(s.createdAt))) &&
        number(s.durationMs) &&
        number(s.trackedMs) &&
        Number(s.trackedMs) <= Number(s.durationMs) &&
        number(s.repetitions) &&
        Array.isArray(s.repetitionTimes) &&
        s.repetitionTimes.every(number) &&
        (s.opennessMin === null || number(s.opennessMin)) &&
        (s.opennessMax === null || number(s.opennessMax)) &&
        (s.averageAngles === null ||
          (Array.isArray(s.averageAngles) &&
            s.averageAngles.length === 5 &&
            s.averageAngles.every(number))) &&
        ["fictional", "live"].includes(String(s.source)),
    ) &&
    list(
      v.reviews,
      (r) =>
        text(r.id) &&
        text(r.patientId) &&
        text(r.reviewedAt) &&
        number(r.durationMinutes),
    )
  );
}
export function readData(): { data: ClinicData; warning: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: seedData(), warning: "" };
    const parsed: unknown = JSON.parse(raw);
    if (!isClinicData(parsed)) throw new Error("invalid");
    return { data: parsed, warning: "" };
  } catch {
    return {
      data: seedData(),
      warning:
        "Saved demo data could not be read. A fresh fictional dataset is in use.",
    };
  }
}
export function persist(data: ClinicData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function clearStorage() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("palma:"))
      .forEach((k) => localStorage.removeItem(k));
    return true;
  } catch {
    return false;
  }
}
