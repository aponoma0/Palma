import { Link, useNavigate } from "react-router-dom";
import { Camera, Pause, RotateCcw, ShieldCheck, Play } from "lucide-react";
import { useHandSession } from "../features/useHandSession";
import { duration, availability } from "../features/session";
import { useStore } from "../data/Store";
import { Badge, Empty, Metric } from "../components/UI";
import { Chart } from "../components/Charts";
export function Demo() {
  const s = useHandSession(),
    navigate = useNavigate(),
    store = useStore();
  const active = s.phase === "running",
    ready = s.phase === "ready";
  return (
    <main className="demo-page page-width">
      <div className="page-intro">
        <div>
          <span className="eyebrow">
            Live computer vision / healthy volunteer demo
          </span>
          <h1>meet your movement.</h1>
        </div>
        <Badge>Research prototype</Badge>
      </div>
      <div className="demo-disclosure">
        <ShieldCheck size={23} />
        <p>
          Explore hand opening and closing, estimated finger angles and
          repetition counting. Video is processed locally, never uploaded or
          recorded. This prototype is not a medical diagnostic or treatment
          tool.
        </p>
      </div>
      <div className="demo-layout">
        <section className="camera-section">
          <div className="camera-top">
            <span className="eyebrow">Camera / front-facing</span>
            <Badge active={s.status === "Active tracking"}>
              {s.phase === "loading"
                ? s.status
                : s.status === "Active tracking"
                  ? "Tracking live"
                  : s.phase === "paused"
                    ? "Paused"
                    : "Standby"}
            </Badge>
          </div>
          <div className="camera-viewport">
            <video
              ref={s.videoRef}
              muted
              playsInline
              aria-label="Live mirrored webcam preview"
            />
            <canvas ref={s.canvasRef} aria-hidden="true" />
            {!["ready", "running"].includes(s.phase) && (
              <div className="camera-empty">
                <Camera size={48} strokeWidth={1} />
                <h2>
                  {s.phase === "loading"
                    ? s.status
                    : s.phase === "paused"
                      ? "take your time."
                      : "a little movement.\na new perspective."}
                </h2>
                <p>
                  {s.phase === "paused"
                    ? "Your camera is off. Resume when you are ready."
                    : "One hand. An ordinary camera. Nothing else."}
                </p>
                {["idle", "error"].includes(s.phase) && (
                  <button
                    className="button lime"
                    onClick={() => void s.startCamera()}
                  >
                    <Camera size={17} /> Start Camera
                  </button>
                )}
              </div>
            )}
            <div className="camera-corners" />
          </div>
          <div className="camera-bottom" role="status">
            <span>{s.status}</span>
            <span className="mono">{s.metrics.hand || "—"} hand</span>
          </div>
          {s.error && (
            <div className="error" role="alert">
              {s.error}
            </div>
          )}
          <div className="session-controls">
            {ready && (
              <button className="button lime" onClick={s.start}>
                <Play size={16} /> Start Session
              </button>
            )}
            {active && (
              <button className="button lavender" onClick={s.pause}>
                <Pause size={16} /> Pause
              </button>
            )}
            {s.phase === "paused" && (
              <button
                className="button lime"
                onClick={() => void s.startCamera(true)}
              >
                <Play size={16} /> Resume
              </button>
            )}
            <button className="button outline" onClick={s.reset}>
              <RotateCcw size={16} />{" "}
              {s.phase === "loading" ? "Cancel camera request" : "Reset"}
            </button>
            <button
              className="button cream"
              disabled={s.metrics.ms === 0}
              onClick={() => {
                const result = s.finish();
                store.setSummary(result.summary, result.plot);
                navigate("/demo/summary");
              }}
            >
              Finish Session
            </button>
          </div>
          <p className="muted small">
            For the clearest view, use even lighting and keep one whole hand in
            frame. A repetition is open → closed → open. Stop if movement is
            uncomfortable.
          </p>
        </section>
        <aside className="live-metrics">
          <div className="rep-panel">
            <span className="eyebrow">Completed repetitions</span>
            <strong className="rep-count">
              {String(s.metrics.reps).padStart(2, "0")}
            </strong>
            <span>Open. Close. Open.</span>
            <div className="openness-meter">
              <span style={{ width: `${(s.metrics.openness ?? 0) * 100}%` }} />
            </div>
            <div className="row-between">
              <span className="small">Hand openness</span>
              <span className="mono">
                {s.metrics.openness === null
                  ? "—"
                  : `${Math.round(s.metrics.openness * 100)}%`}
              </span>
            </div>
          </div>
          <div className="metric-pair">
            <Metric label="Session time" value={duration(s.metrics.ms)} />
            <Metric
              label="Movement"
              value={s.metrics.state === "unavailable" ? "—" : s.metrics.state}
            />
          </div>
          <section className="angle-panel">
            <div className="section-heading">
              <h2>estimated angles</h2>
              <span className="mono">DEG</span>
            </div>
            {[
              "Thumb IP",
              "Index PIP",
              "Middle PIP",
              "Ring PIP",
              "Little PIP",
            ].map((name, i) => (
              <div className="angle-row" key={name}>
                <span>{name}</span>
                <strong className="mono">
                  {s.metrics.angles
                    ? `${Math.round(s.metrics.angles[i])}°`
                    : "—"}
                </strong>
              </div>
            ))}
            <p className="small">
              Unvalidated inter-segment estimates. Straight joints approach
              180°. Not a clinical range-of-motion assessment.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
export function Summary() {
  const { summary, plot, data, update, warning } = useStore();
  if (!summary)
    return (
      <main className="page-width summary-page">
        <Empty title="No session yet">
          <p>Complete a live demonstration to see your movement summary.</p>
          <Link className="button lime" to="/demo">
            Open live demo
          </Link>
        </Empty>
      </main>
    );
  const saved = data.sessions.some((s) => s.id === summary.id);
  return (
    <main className="page-width summary-page">
      <span className="eyebrow">
        Live anonymous demonstration / session complete
      </span>
      <h1>
        every movement,
        <br />a little more visible.
      </h1>
      <p>
        Your actual demonstration activity, summarised. No video was recorded.
      </p>
      {warning && (
        <p className="notice" role="status">
          {warning}
        </p>
      )}
      <div className="summary-metrics">
        <Metric label="Duration" value={duration(summary.durationMs)} />
        <Metric label="Repetitions" value={summary.repetitions} />
        <Metric
          label="Tracking availability"
          value={`${availability(summary)}%`}
        />
        <Metric
          label="Openness range"
          value={
            summary.opennessMin === null
              ? "—"
              : `${Math.round(summary.opennessMin * 100)}–${Math.round(summary.opennessMax! * 100)}%`
          }
        />
      </div>
      <div className="light-panel">
        <h2>movement over time</h2>
        <p className="muted">
          Estimated openness (%). Gaps indicate unavailable tracking.
        </p>
        <Chart
          data={plot.map((p) => ({
            label: `${p.seconds}s`,
            value: p.openness,
          }))}
          label="Actual session hand openness over time"
        />
        <h3>Repetition history</h3>
        {summary.repetitionTimes.length ? (
          <div className="rep-history">
            {summary.repetitionTimes.map((time, i) => (
              <span className="badge" key={i}>
                Rep {i + 1} · {duration(time)}
              </span>
            ))}
          </div>
        ) : (
          <p>No complete open–closed–open cycles were recorded.</p>
        )}
      </div>
      <div className="actions">
        <button
          className="button lime"
          disabled={saved}
          onClick={() =>
            update((d) => ({
              ...d,
              sessions: d.sessions.some((s) => s.id === summary.id)
                ? d.sessions
                : [summary, ...d.sessions],
            }))
          }
        >
          {saved ? "Saved to Demo volunteer" : "Save summary locally"}
        </button>
        <Link
          className="button lavender"
          to="/dashboard/patients/demo-volunteer"
        >
          Open therapist dashboard
        </Link>
        <Link className="button outline" to="/demo">
          Restart demo
        </Link>
        <Link to="/">Back to website</Link>
      </div>
      <p className="small muted">
        Saving stores only aggregate measurements and repetition timing on this
        device, attached to the fictional Demo volunteer record. The movement
        plot is not saved. These estimates are not a diagnosis or treatment
        recommendation.
      </p>
    </main>
  );
}
