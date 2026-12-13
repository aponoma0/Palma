import { useState } from "react";
import { Download, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../data/Store";
import { Badge, Metric } from "../components/UI";
import { csv, dateLabel, download } from "../utils/export";
import { duration } from "../features/session";
export function Monitoring() {
  const { data, update } = useStore();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)),
    [patient, setPatient] = useState("All"),
    [notice, setNotice] = useState("");
  const sessions = data.sessions.filter(
    (s) =>
      s.createdAt.startsWith(month) &&
      (patient === "All" || s.patientId === patient),
  );
  const reviews = data.reviews.filter(
    (r) =>
      r.reviewedAt.startsWith(month) &&
      (patient === "All" || r.patientId === patient),
  );
  function exportRecords() {
    const rows: (string | number)[][] = [
      [
        "Record type",
        "Patient ID (fictional)",
        "Date",
        "Session duration seconds",
        "Repetitions",
        "Review duration minutes",
        "Source",
        "Disclaimer",
      ],
      ...sessions.map((s) => [
        "Session",
        s.patientId,
        s.createdAt,
        Math.round(s.durationMs / 1000),
        s.repetitions,
        "",
        s.source === "live"
          ? "Live anonymous demonstration"
          : "Fictional demonstration",
        "RTM documentation prototype — not validated for insurance billing.",
      ]),
      ...reviews.map((r) => [
        "Review",
        r.patientId,
        r.reviewedAt,
        "",
        "",
        r.durationMinutes,
        "Manual demonstration review",
        "RTM documentation prototype — not validated for insurance billing.",
      ]),
    ];
    download(`palma-monitoring-${month || "all"}.csv`, csv(rows));
    setNotice("Demonstration CSV exported for the selected filters.");
  }
  return (
    <>
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">A record of connection</span>
          <h1>monitoring.</h1>
          <p>Activity and documentation, brought together.</p>
        </div>
        <button className="button dark" onClick={exportRecords}>
          <Download size={16} />
          Export demo CSV
        </button>
      </div>
      <div className="notice strong">
        RTM documentation prototype — not validated for insurance billing.
      </div>
      <p className="small muted">
        No reimbursement eligibility calculations, claims submission or
        compliance certification. This is a conceptual workflow with fictional
        patient identities.
      </p>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <div className="monitoring-filters">
        <label>
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>
        <label>
          Fictional patient
          <select value={patient} onChange={(e) => setPatient(e.target.value)}>
            <option value="All">All patients</option>
            {data.patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="kpi-grid three">
        <Metric
          label="Session completion logs"
          value={sessions.length}
          detail="Selected period, all labelled sources"
        />
        <Metric
          label="Patient activity days"
          value={
            new Set(sessions.map((s) => s.patientId + s.createdAt.slice(0, 10)))
              .size
          }
          detail="Sum of distinct days per patient"
        />
        <Metric
          label="Manual review time"
          value={`${reviews.reduce((n, r) => n + r.durationMinutes, 0)} min`}
          detail="Entered demonstration durations"
        />
      </div>
      <div className="dashboard-charts">
        <section className="panel">
          <h2>log a demonstration review</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const minutes = Number(f.get("minutes"));
              if (!Number.isFinite(minutes) || minutes <= 0) return;
              update((d) => ({
                ...d,
                reviews: [
                  {
                    id: crypto.randomUUID(),
                    patientId: String(f.get("patient")),
                    reviewedAt: new Date().toISOString(),
                    durationMinutes: minutes,
                  },
                  ...d.reviews,
                ],
              }));
              setNotice(
                "Demonstration review logged with the current timestamp.",
              );
              e.currentTarget.reset();
            }}
          >
            <label>
              Fictional patient
              <select name="patient" required>
                {data.patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Review duration (minutes)
              <input
                name="minutes"
                type="number"
                min="1"
                max="480"
                step="1"
                required
                placeholder="e.g. 5"
              />
            </label>
            <button className="button dark">
              <Clock size={16} />
              Log review
            </button>
          </form>
        </section>
        <section className="panel">
          <h2>clinician review log</h2>
          {reviews.length ? (
            <ul className="activity-feed">
              {reviews.map((r) => (
                <li key={r.id}>
                  <Clock size={18} />
                  <div>
                    <Link to={`/dashboard/patients/${r.patientId}`}>
                      {data.patients.find((p) => p.id === r.patientId)?.label}
                    </Link>
                    <p>
                      {new Date(r.reviewedAt).toLocaleString("en-GB")} ·{" "}
                      {r.durationMinutes} min
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>No reviews in this period.</p>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>session completion records</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Activity date</th>
                <th>Fictional patient</th>
                <th>Duration</th>
                <th>Repetitions</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {[...sessions]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .map((s) => (
                  <tr key={s.id}>
                    <td>{dateLabel(s.createdAt)}</td>
                    <td>
                      <Link to={`/dashboard/patients/${s.patientId}`}>
                        {s.patientId}
                      </Link>
                    </td>
                    <td className="mono">{duration(s.durationMs)}</td>
                    <td>{s.repetitions}</td>
                    <td>
                      <Badge>
                        {s.source === "live"
                          ? "Live anonymous demo"
                          : "Fictional session"}
                      </Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!sessions.length && (
            <p className="empty">No sessions match this period.</p>
          )}
        </div>
      </section>
    </>
  );
}
