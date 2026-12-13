import type { ClinicData, SessionSummary } from "../types";
export function seedData(): ClinicData {
  const patients = Array.from({ length: 8 }, (_, i) => ({
    id: `PT-${String(i + 1).padStart(3, "0")}`,
    label: `Patient ${String(i + 1).padStart(3, "0")}`,
    status: (i === 2 || i === 5 ? "Review needed" : "On track") as
      "Review needed" | "On track",
    notes:
      "Fictional record for product demonstration. No clinical assessment.",
    active: true,
  }));
  const programmes = [
    {
      id: "p1",
      name: "Hand movement familiarisation",
      archived: false,
      tasks: [
        {
          id: "t1",
          name: "Open and close hand",
          repetitions: 10,
          instructions:
            "Sample movement task for a healthy volunteer demonstration.",
        },
      ],
    },
    {
      id: "p2",
      name: "Camera movement practice",
      archived: false,
      tasks: [
        {
          id: "t2",
          name: "Open and close hand",
          repetitions: 8,
          instructions:
            "Keep one hand visible to explore the tracking interface.",
        },
      ],
    },
  ];
  const sessions: SessionSummary[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  patients.forEach((p, i) => {
    for (let day = 20; day >= 0; day--) {
      if ((day + i) % 3 === 0 || (i === 2 && day % 2 === 0)) continue;
      const date = new Date(today);
      date.setDate(date.getDate() - day);
      const reps = 6 + ((day + i) % 6);
      const durationMs = (100 + ((day * 7 + i * 13) % 180)) * 1000;
      sessions.push({
        id: `seed-${i}-${day}`,
        patientId: p.id,
        createdAt: date.toISOString(),
        durationMs,
        trackedMs: Math.round(durationMs * (0.8 + ((i + day) % 15) / 100)),
        repetitions: reps,
        repetitionTimes: Array.from(
          { length: reps },
          (_, r) => ((r + 1) * durationMs) / (reps + 1),
        ),
        opennessMin: 0.12,
        opennessMax: 0.88,
        averageAngles: [137, 142, 146, 141, 139],
        source: "fictional",
      });
    }
  });
  return {
    version: 1,
    patients: [
      ...patients,
      {
        id: "demo-volunteer",
        label: "Demo volunteer",
        status: "New",
        notes:
          "Designated fictional record for explicitly saved anonymous live demonstrations.",
        active: false,
      },
    ],
    programmes,
    assignments: patients.map((p, i) => ({
      id: `a${i}`,
      patientId: p.id,
      programmeId: i % 2 ? "p2" : "p1",
      assignedAt: new Date(today.getTime() - 21 * 86400000).toISOString(),
      targetSessions: 21,
    })),
    sessions,
    reviews: [
      {
        id: "r1",
        patientId: "PT-001",
        reviewedAt: today.toISOString(),
        durationMinutes: 5,
      },
    ],
  };
}
