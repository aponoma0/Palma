import type { ClinicData } from "../types";
export const currentAssignment = (d: ClinicData, id: string) =>
  d.assignments
    .filter((a) => a.patientId === id)
    .sort((a, b) => b.assignedAt.localeCompare(a.assignedAt))[0];
export const patientSessions = (d: ClinicData, id: string) =>
  d.sessions
    .filter((s) => s.patientId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export function completion(d: ClinicData, id: string) {
  const a = currentAssignment(d, id);
  if (!a) return null;
  return Math.min(
    100,
    Math.round(
      (d.sessions.filter(
        (s) => s.patientId === id && s.createdAt >= a.assignedAt,
      ).length /
        a.targetSessions) *
        100,
    ),
  );
}
export function activityDays(d: ClinicData, patientId?: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const start = new Date(today);
    start.setDate(start.getDate() - 6 + i);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return {
      label: start.toLocaleDateString("en-GB", { weekday: "short" }),
      value: d.sessions.filter(
        (s) =>
          (!patientId || s.patientId === patientId) &&
          new Date(s.createdAt) >= start &&
          new Date(s.createdAt) < end,
      ).length,
    };
  });
}
