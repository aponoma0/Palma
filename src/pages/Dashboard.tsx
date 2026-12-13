import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Plus, ClipboardCheck } from "lucide-react";
import { useStore } from "../data/Store";
import {
  activityDays,
  completion,
  currentAssignment,
  patientSessions,
} from "../data/selectors";
import { PatientTable } from "../components/PatientTable";
import { Chart } from "../components/Charts";
import { Badge, Empty, Metric, Modal } from "../components/UI";
import { availability, duration } from "../features/session";
import { dateLabel } from "../utils/export";
import type { SessionSummary } from "../types";
export function Overview() {
  const { data } = useStore();
  const active = data.patients.filter((p) => p.active);
  const fictional = data.sessions.filter((s) => s.source === "fictional");
  const completionValues = active
    .map((p) => completion(data, p.id))
    .filter((v): v is number => v !== null);
  const weekly = activityDays({ ...data, sessions: fictional });
  const weeklyCompletion = weekly.map((d) => ({
    ...d,
    value: Math.round((d.value / Math.max(1, active.length)) * 100),
  }));
  const engagement = Array.from({ length: 3 }, (_, i) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (2 - i) * 7 - 6);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return {
      label: i === 2 ? "This week" : `${3 - i} weeks`,
      value: new Set(
        fictional
          .filter(
            (s) =>
              new Date(s.createdAt) >= start && new Date(s.createdAt) < end,
          )
          .map((s) => s.patientId),
      ).size,
    };
  });
  return (
    <>
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">A connected view of care</span>
          <h1>clinic overview.</h1>
          <p>What’s happening between appointments.</p>
        </div>
        <Link className="button dark" to="/dashboard/programmes">
          <Plus size={16} /> Create programme
        </Link>
      </div>
      <div className="kpi-grid">
        <Metric
          label="Active patients"
          value={active.length}
          detail="Fictional clinic records"
        />
        <Metric
          label="Programme completion"
          value={`${Math.round(completionValues.reduce((a, b) => a + b, 0) / Math.max(1, completionValues.length))}%`}
          detail="Against sample session targets"
        />
        <Metric
          label="Completed sessions"
          value={fictional.length}
          detail="Seeded fictional sessions"
        />
        <Metric
          label="Requiring review"
          value={active.filter((p) => p.status === "Review needed").length}
          detail="Demonstration monitoring status"
        />
        <Metric
          label="Average session"
          value={duration(
            fictional.reduce((n, s) => n + s.durationMs, 0) /
              Math.max(1, fictional.length),
          )}
          detail="Fictional session duration"
        />
      </div>
      <div className="dashboard-charts">
        <section className="panel">
          <div className="section-heading">
            <h2>weekly completion</h2>
            <Badge>Last 7 days</Badge>
          </div>
          <p className="small muted">
            Daily sessions / active fictional patients (%)
          </p>
          <Chart
            data={weeklyCompletion}
            bar
            label="Daily sample programme completion percentage"
          />
        </section>
        <section className="panel">
          <h2>session activity</h2>
          <p className="small muted">Fictional sessions per day</p>
          <Chart
            data={weekly}
            label="Fictional session activity over seven days"
          />
        </section>
      </div>
      <section className="panel patient-panel">
        <div className="section-heading">
          <h2>your patients</h2>
          <Link className="table-link" to="/dashboard/patients">
            Patient directory
          </Link>
        </div>
        <PatientTable />
      </section>
      <div className="dashboard-charts">
        <section className="panel">
          <h2>engagement trends</h2>
          <p className="small muted">
            Distinct fictional patients active each week
          </p>
          <Chart
            data={engagement}
            label="Weekly number of engaged fictional patients"
          />
        </section>
        <section className="panel">
          <h2>recent activity</h2>
          <ul className="activity-feed">
            {[...data.sessions]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 5)
              .map((s) => (
                <li key={s.id}>
                  <ClipboardCheck size={18} />
                  <div>
                    <Link to={`/dashboard/patients/${s.patientId}`}>
                      {data.patients.find((p) => p.id === s.patientId)?.label}
                    </Link>
                    <p>
                      {s.repetitions} repetitions ·{" "}
                      {s.source === "live"
                        ? "Live anonymous demo"
                        : "Fictional session"}
                    </p>
                  </div>
                  <time>{dateLabel(s.createdAt)}</time>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </>
  );
}
export function Patients() {
  return (
    <>
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">Your demonstration caseload</span>
          <h1>patients.</h1>
          <p>Fictional records. A real look at the workflow.</p>
        </div>
        <Badge>Demo clinic</Badge>
      </div>
      <section className="panel">
        <PatientTable />
      </section>
    </>
  );
}
export function PatientProfile() {
  const { id } = useParams();
  const { data, update } = useStore();
  const patient = data.patients.find((p) => p.id === id);
  const [selected, setSelected] = useState<SessionSummary | null>(null),
    [assign, setAssign] = useState(false),
    [programme, setProgramme] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [notice, setNotice] = useState("");
  if (!patient)
    return (
      <Empty title="Patient not found">
        <Link to="/dashboard/patients">Return to directory</Link>
      </Empty>
    );
  const all = patientSessions(data, patient.id),
    sessions = all.filter(
      (s) =>
        (!from || s.createdAt.slice(0, 10) >= from) &&
        (!to || s.createdAt.slice(0, 10) <= to),
    );
  const a = currentAssignment(data, patient.id);
  const assigned = data.programmes.find((p) => p.id === a?.programmeId);
  const last = sessions[0];
  const reviews = data.reviews.filter(
    (r) =>
      r.patientId === patient.id &&
      (!from || r.reviewedAt.slice(0, 10) >= from) &&
      (!to || r.reviewedAt.slice(0, 10) <= to),
  );
  return (
    <>
      <Link className="breadcrumb" to="/dashboard/patients">
        Patients / {patient.id}
      </Link>
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">Fictional patient record</span>
          <h1>{patient.label.toLowerCase()}.</h1>
          <Badge active={patient.status === "On track"}>{patient.status}</Badge>
        </div>
        <button
          className="button dark"
          onClick={() => {
            setProgramme(data.programmes.find((p) => !p.archived)?.id ?? "");
            setAssign(true);
          }}
        >
          <Plus size={16} />
          Assign programme
        </button>
      </div>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="kpi-grid three">
        <Metric label="Completed sessions" value={all.length} />
        <Metric
          label="Programme completion"
          value={
            completion(data, patient.id) === null
              ? "—"
              : `${completion(data, patient.id)}%`
          }
        />
        <Metric label="Latest repetitions" value={all[0]?.repetitions ?? "—"} />
      </div>
      <div className="dashboard-charts">
        <section className="panel">
          <span className="eyebrow">Assigned demonstration programme</span>
          <h2>{assigned?.name ?? "No programme assigned"}</h2>
          {assigned && (
            <>
              <Badge>
                {assigned.archived ? "Archived programme" : "Sample programme"}
              </Badge>
              <ul className="task-list">
                {assigned.tasks.map((t) => (
                  <li key={t.id}>
                    <strong>{t.name}</strong>
                    <span className="mono">{t.repetitions} reps</span>
                    <p>{t.instructions}</p>
                  </li>
                ))}
              </ul>
              <p className="small muted">
                Target: {a?.targetSessions} demonstration sessions. Not a
                treatment prescription.
              </p>
            </>
          )}
        </section>
        <section className="panel">
          <h2>programme activity</h2>
          <Chart
            data={activityDays(data, patient.id)}
            bar
            label="Patient sessions completed over the last seven days"
          />
        </section>
      </div>
      <section className="panel">
        <div className="section-heading">
          <h2>session history</h2>
          <div className="date-filters">
            <label>
              From
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
            <button
              className="text-button"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
            >
              Clear dates
            </button>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Duration</th>
                <th>Repetitions</th>
                <th>Tracking</th>
                <th>Source</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>{dateLabel(s.createdAt)}</td>
                  <td className="mono">{duration(s.durationMs)}</td>
                  <td>{s.repetitions}</td>
                  <td>{availability(s)}%</td>
                  <td>
                    <Badge>
                      {s.source === "live"
                        ? "Live anonymous demo"
                        : "Fictional"}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className="text-button"
                      onClick={() => setSelected(s)}
                    >
                      View session
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!sessions.length && <Empty title="No sessions in this period" />}
        </div>
      </section>
      <div className="dashboard-charts">
        <section className="panel">
          <h2>estimated movement metrics</h2>
          <p className="small muted">
            Most recent session within the selected period. Unvalidated
            estimates.
          </p>
          {last ? (
            <>
              <div className="angle-row">
                <span>Openness range</span>
                <span className="mono">
                  {last.opennessMin === null
                    ? "—"
                    : `${Math.round(last.opennessMin * 100)}–${Math.round(last.opennessMax! * 100)}%`}
                </span>
              </div>
              {[
                "Thumb IP",
                "Index PIP",
                "Middle PIP",
                "Ring PIP",
                "Little PIP",
              ].map((n, i) => (
                <div className="angle-row" key={n}>
                  <span>{n} average</span>
                  <span className="mono">
                    {last.averageAngles
                      ? `${Math.round(last.averageAngles[i])}°`
                      : "—"}
                  </span>
                </div>
              ))}
            </>
          ) : (
            <p>No measurements yet.</p>
          )}
        </section>
        <section className="panel">
          <h2>demonstration notes</h2>
          <form
            key={patient.id + patient.notes}
            onSubmit={(e) => {
              e.preventDefault();
              const notes = String(
                new FormData(e.currentTarget).get("notes") ?? "",
              );
              update((d) => ({
                ...d,
                patients: d.patients.map((p) =>
                  p.id === patient.id ? { ...p, notes } : p,
                ),
              }));
              setNotice("Demonstration notes updated.");
            }}
          >
            <label>
              Fictional content only — do not enter personal or medical
              information
              <textarea
                name="notes"
                defaultValue={patient.notes}
                rows={5}
                maxLength={2000}
              />
            </label>
            <button className="button dark" type="submit">
              Save notes
            </button>
          </form>
        </section>
      </div>
      <section className="panel">
        <h2>monitoring activity log</h2>
        {reviews.length ? (
          reviews.map((r) => (
            <p key={r.id}>
              {dateLabel(r.reviewedAt)} · Clinician review logged ·{" "}
              {r.durationMinutes} minutes
            </p>
          ))
        ) : (
          <p>No clinician reviews in this period.</p>
        )}
        <Link className="table-link" to="/dashboard/monitoring">
          Open monitoring
        </Link>
      </section>
      {selected && (
        <Modal title="Demonstration session" onClose={() => setSelected(null)}>
          <Badge>
            {selected.source === "live"
              ? "Actual anonymous demo activity"
              : "Fictional session"}
          </Badge>
          <p>{dateLabel(selected.createdAt)}</p>
          <div className="summary-metrics">
            <Metric label="Duration" value={duration(selected.durationMs)} />
            <Metric label="Repetitions" value={selected.repetitions} />
            <Metric label="Tracking" value={`${availability(selected)}%`} />
          </div>
          <h3>Repetition history</h3>
          <div className="rep-history">
            {selected.repetitionTimes.map((t, i) => (
              <span className="badge" key={i}>
                #{i + 1} · {duration(t)}
              </span>
            ))}
          </div>
          {!selected.repetitions && <p>No complete repetitions recorded.</p>}
          <p className="small">
            No raw landmarks, video or spatial trajectory was saved. These
            estimates are not a clinical assessment.
          </p>
        </Modal>
      )}
      {assign && (
        <Modal title="Assign sample programme" onClose={() => setAssign(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update((d) => ({
                ...d,
                assignments: [
                  ...d.assignments,
                  {
                    id: crypto.randomUUID(),
                    patientId: patient.id,
                    programmeId: programme,
                    assignedAt: new Date().toISOString(),
                    targetSessions: 14,
                  },
                ],
              }));
              setAssign(false);
              setNotice(
                "Sample programme assigned with a 14-session demonstration target.",
              );
            }}
          >
            <label>
              Programme
              <select
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select programme
                </option>
                {data.programmes
                  .filter((p) => !p.archived)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
            <p>
              Demonstration only. This does not prescribe a medical programme.
              New assignments use a sample target of 14 sessions.
            </p>
            <button className="button dark" disabled={!programme}>
              Assign programme
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
