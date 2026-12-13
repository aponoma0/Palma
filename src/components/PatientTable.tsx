import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useStore } from "../data/Store";
import {
  completion,
  currentAssignment,
  patientSessions,
} from "../data/selectors";
import { dateLabel } from "../utils/export";
import { Badge } from "./UI";
export function PatientTable() {
  const { data } = useStore();
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("All"),
    [programme, setProgramme] = useState("All");
  const patients = data.patients.filter(
    (p) =>
      (p.id + " " + p.label).toLowerCase().includes(query.toLowerCase()) &&
      (status === "All" || p.status === status) &&
      (programme === "All" ||
        currentAssignment(data, p.id)?.programmeId === programme),
  );
  return (
    <>
      <div className="table-filters">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Search patients"
            placeholder="Search patient ID or label"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="sr-only" htmlFor="status-filter">
          Monitoring status
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All statuses</option>
          {["On track", "Review needed", "New"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="programme-filter">
          Assigned programme
        </label>
        <select
          id="programme-filter"
          value={programme}
          onChange={(e) => setProgramme(e.target.value)}
        >
          <option value="All">All programmes</option>
          {data.programmes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="table-scroll">
        <table className="patient-table">
          <thead>
            <tr>
              <th>Fictional patient</th>
              <th>Assigned programme</th>
              <th>Last session</th>
              <th>Completion</th>
              <th>Monitoring status</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => {
              const a = currentAssignment(data, p.id),
                sessions = patientSessions(data, p.id),
                percent = completion(data, p.id);
              return (
                <tr key={p.id}>
                  <td>
                    <Link
                      className="patient-name"
                      to={`/dashboard/patients/${p.id}`}
                    >
                      <span className="patient-avatar">
                        {p.id === "demo-volunteer" ? "DV" : p.id.slice(-2)}
                      </span>
                      <span>
                        {p.label}
                        <small className="mono">{p.id}</small>
                      </span>
                    </Link>
                  </td>
                  <td>
                    {data.programmes.find((p) => p.id === a?.programmeId)
                      ?.name ?? "Not assigned"}
                  </td>
                  <td>
                    {sessions[0]
                      ? dateLabel(sessions[0].createdAt)
                      : "No sessions"}
                  </td>
                  <td>
                    <span className="mono">
                      {percent === null ? "—" : `${percent}%`}
                    </span>
                    {percent !== null && (
                      <div className="mini-progress">
                        <span style={{ width: `${percent}%` }} />
                      </div>
                    )}
                  </td>
                  <td>
                    <Badge active={p.status === "On track"}>{p.status}</Badge>
                  </td>
                  <td>
                    <Link
                      className="table-link"
                      to={`/dashboard/patients/${p.id}`}
                    >
                      View Patient
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!patients.length && (
          <p className="empty">No patients match these filters.</p>
        )}
      </div>
      <p className="small muted">
        {patients.length} fictional records · Completion = sessions since
        assignment / sample session target, capped at 100%.
      </p>
    </>
  );
}
