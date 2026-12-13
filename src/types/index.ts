export interface Point {
  x: number;
  y: number;
  z: number;
}
export type MovementState = "open" | "closed" | "transition" | "unavailable";
export interface TrackingSample {
  time: number;
  landmarks: Point[];
  world: Point[];
  handedness: string;
}
export interface SessionSummary {
  id: string;
  createdAt: string;
  durationMs: number;
  trackedMs: number;
  repetitions: number;
  repetitionTimes: number[];
  opennessMin: number | null;
  opennessMax: number | null;
  averageAngles: number[] | null;
  source: "fictional" | "live";
  patientId: string;
}
export interface Patient {
  id: string;
  label: string;
  status: "On track" | "Review needed" | "New";
  notes: string;
  active: boolean;
}
export interface Task {
  id: string;
  name: string;
  repetitions: number;
  instructions: string;
}
export interface Programme {
  id: string;
  name: string;
  tasks: Task[];
  archived: boolean;
}
export interface ProgrammeAssignment {
  id: string;
  patientId: string;
  programmeId: string;
  assignedAt: string;
  targetSessions: number;
}
export interface MonitoringReview {
  id: string;
  patientId: string;
  reviewedAt: string;
  durationMinutes: number;
}
export interface ClinicData {
  version: 1;
  patients: Patient[];
  programmes: Programme[];
  assignments: ProgrammeAssignment[];
  sessions: SessionSummary[];
  reviews: MonitoringReview[];
}
export interface PlotPoint {
  seconds: number;
  openness: number | null;
}
