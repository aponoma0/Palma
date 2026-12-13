import { useState } from "react";
import { Link } from "react-router-dom";
import { ScanLine, Webcam, Activity, Check, Plus } from "lucide-react";
import { HandIllustration } from "../components/HandIllustration";
import { Badge } from "../components/UI";
export function Landing() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <main>
      <section className="hero grid-bg">
        <div className="hero-content">
          <span className="eyebrow">
            <span className="tiny-cross">+</span> Computer vision. Human
            connection.
          </span>
          <h1>
            recovery
            <br />
            beyond
            <br />
            the clinic<span className="lime-text">.</span>
          </h1>
          <p>
            Palma transforms ordinary webcams into intelligent rehabilitation
            monitoring tools, helping clinics stay connected with patients
            between appointments.
          </p>
          <div className="actions">
            <Link className="button lime" to="/demo">
              try live demo
            </Link>
            <a className="text-link" href="#technology">
              explore the technology
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-topline">
            <span>HAND / 01</span>
            <span>MARKERLESS VISION</span>
          </div>
          <HandIllustration />
          <div className="visual-annotation annotation-one">
            <span className="annotation-line" />
            <span>
              21 landmarks.
              <br />a new perspective.
            </span>
          </div>
          <div className="visual-annotation annotation-two">
            <span className="lime-text">●</span> Illustrative landmark study
          </div>
        </div>
        <div className="hero-stats">
          <div>
            <strong>21</strong>
            <span>hand landmarks</span>
          </div>
          <div>
            <strong>$0</strong>
            <span>additional hardware</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>browser-based</span>
          </div>
          <span className="hero-footnote">
            Built for the space
            <br />
            between appointments.
          </span>
        </div>
      </section>
      <section className="problem-section section-pad" id="product">
        <div className="section-kicker">
          <span className="eyebrow">The missing connection</span>
          <span className="mono">CLINIC ← → HOME</span>
        </div>
        <div className="problem-heading">
          <h2>
            rehabilitation
            <br />
            has a blind spot.
          </h2>
          <p>
            Recovery continues at home.
            <br />
            Visibility often doesn’t.
          </p>
        </div>
        <div className="problem-grid">
          <div className="orbit-illustration" aria-hidden="true">
            <div className="orbit-ring" />
            <div className="orbit-ring second" />
            <div className="orbit-core">
              <ScanLine size={58} strokeWidth={1} />
            </div>
            <span className="orbit-label top">IN-CLINIC INSIGHT</span>
            <span className="orbit-label bottom">BETWEEN APPOINTMENTS?</span>
            <i />
            <i />
          </div>
          <div className="problem-list">
            {[
              [
                "Limited visibility",
                "Therapists have limited information about how patients complete their home rehabilitation programmes between appointments.",
              ],
              [
                "Compensatory movements",
                "Patients may perform assigned movements using compensatory shoulder or trunk motion that goes unnoticed outside the clinic.",
              ],
              [
                "Expensive hardware",
                "Specialised rehabilitation devices can introduce additional equipment, maintenance and implementation costs.",
              ],
              [
                "Manual documentation",
                "Monitoring patient activity and maintaining documentation can create additional administrative work for clinics.",
              ],
            ].map(([title, copy]) => (
              <article key={title}>
                <Plus size={19} />
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="solution-section section-pad">
        <span className="eyebrow">Less equipment. More connection.</span>
        <h2>
          one camera.
          <br />
          <span>more insight.</span>
        </h2>
        <div className="solution-grid">
          <article className="solution-main">
            <Webcam size={42} strokeWidth={1} />
            <h3>
              Browser-based
              <br />
              computer vision
            </h3>
            <p>
              Track supported hand movements using an ordinary phone or laptop
              camera.
            </p>
            <span className="mono">YOUR DEVICE IS THE STARTING POINT.</span>
          </article>
          <article className="solution-secondary">
            <strong className="zero">0</strong>
            <div>
              <h3>Zero additional hardware</h3>
              <p>
                No specialised gloves, wearable sensors or external tracking
                equipment required.
              </p>
            </div>
          </article>
          <article className="solution-tertiary">
            <Activity size={34} strokeWidth={1} />
            <div>
              <h3>Remote monitoring</h3>
              <p>
                Provide therapists with structured information about home
                programme completion and supported movement metrics.
              </p>
            </div>
          </article>
        </div>
      </section>
      <section className="how-section section-pad">
        <div className="section-heading">
          <h2>
            from clinic
            <br />
            to home.
          </h2>
          <p>
            A simple connection.
            <br />
            Built around existing routines.
          </p>
        </div>
        <div className="process">
          {[
            ["01", "Assign", "Therapist assigns a home programme."],
            ["02", "Connect", "Patient opens Palma on an existing device."],
            ["03", "Move", "Computer vision tracks supported movements."],
            ["04", "Review", "Therapist reviews session data."],
          ].map(([n, title, copy]) => (
            <article key={n}>
              <span className="step-number mono">{n}</span>
              <div className="step-line" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section
        className="technology-section section-pad grid-bg"
        id="technology"
      >
        <div className="technology-visual">
          <span className="eyebrow">Interactive anatomy / illustrative</span>
          <HandIllustration interactive />
        </div>
        <div className="technology-copy">
          <span className="eyebrow">Inside the prototype</span>
          <h2>
            movement,
            <br />
            measured.
          </h2>
          <p>
            From pixels to landmarks. From landmarks to a clearer picture of
            movement.
          </p>
          <div className="technology-list">
            {[
              "Markerless hand tracking",
              "Estimated finger joint angles",
              "Movement recognition & repetition counting",
              "In-memory motion trajectories",
              "Client-side video processing",
            ].map((t) => (
              <div key={t}>
                <Check size={16} />
                <span>{t}</span>
                <Badge>Implemented</Badge>
              </div>
            ))}
          </div>
          <div className="planned">
            <span className="eyebrow">On the research roadmap</span>
            <p>
              Experimental shoulder and trunk tracking, compensatory movement
              detection, and clinical validation.
            </p>
            <span className="small">
              Planned technology — not implemented in this prototype. Estimated
              angles are not clinically validated measurements.
            </span>
          </div>
          <Link className="text-link" to="/demo">
            Experience live tracking
          </Link>
        </div>
      </section>
      <section className="clinics-section section-pad" id="clinics">
        <div>
          <span className="eyebrow">
            For PT, OT & neuro-rehabilitation clinics
          </span>
          <h2>
            built
            <br />
            for clinics.
          </h2>
          <p className="lead">
            A wider view of home rehabilitation.
            <br />
            Without a new hardware cupboard.
          </p>
          <Link className="button dark" to="/dashboard">
            explore therapist dashboard
          </Link>
        </div>
        <div className="clinic-value">
          {[
            "Extend rehabilitation beyond in-person appointments",
            "Monitor home programme completion",
            "Review structured session data",
            "Reduce manual documentation",
            "Support future RTM documentation workflows",
            "Avoid specialised hardware purchases",
          ].map((t) => (
            <div key={t}>
              <Plus size={18} />
              <span>{t}</span>
            </div>
          ))}
          <div className="pricing">
            <div>
              <span className="eyebrow">Proposed pricing</span>
              <strong>
                $35<span>/ month</span>
              </strong>
            </div>
            <p>
              per active patient
              <br />
              <small>
                Proposed business model, not an available paid plan.
              </small>
            </p>
          </div>
          <p className="small">
            No claims of guaranteed reimbursement, clinical effectiveness or
            profitability. RTM documentation is a conceptual prototype, not
            validated for insurance billing.
          </p>
        </div>
      </section>
      <section className="pilot-section section-pad grid-bg" id="pilot">
        <div>
          <span className="eyebrow">Let’s close the distance</span>
          <h2>
            bring
            <br />
            recovery
            <br />
            closer.
          </h2>
          <p>
            Explore what a more connected rehabilitation experience could look
            like for your clinic.
          </p>
          <Link className="button lime" to="/demo">
            try the live demo
          </Link>
          <div className="pilot-footnote">
            <span className="wordmark">palma.</span>
            <span className="mono">
              HUMAN MOVEMENT.
              <br />
              NEW POSSIBILITIES.
            </span>
          </div>
        </div>
        <form
          className="pilot-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          onChange={() => setSubmitted(false)}
        >
          <h3>request a pilot</h3>
          <p>
            This is a demonstration form. Entries are validated locally and are
            not sent or saved.
          </p>
          <div className="form-grid">
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={100} />
            </label>
            <label>
              Work email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={150}
              />
            </label>
            <label>
              Clinic name
              <input name="clinic" required maxLength={150} />
            </label>
            <label>
              Country
              <input
                name="country"
                autoComplete="country-name"
                required
                maxLength={100}
              />
            </label>
          </div>
          <label>
            Estimated number of patients
            <input
              type="number"
              min="1"
              max="100000"
              step="1"
              required
              name="patients"
            />
          </label>
          <label>
            Message <span className="muted">(optional)</span>
            <textarea rows={3} name="message" maxLength={1000} />
          </label>
          <button className="button lavender" type="submit">
            Validate demo request
          </button>
          {submitted && (
            <p role="status" className="form-success">
              Your form passed local validation. Nothing was sent or saved.
            </p>
          )}
        </form>
      </section>
      <section className="privacy-strip section-pad" id="privacy">
        <Shield />
        <div>
          <h3>your camera stays yours.</h3>
          <p>
            Camera frames are processed in memory on your device. Palma does not
            upload, record or store footage. Only summaries you explicitly save
            are stored locally. Dashboard records are fictional. You can clear
            saved demo data from the dashboard.
          </p>
        </div>
      </section>
    </main>
  );
}
function Shield() {
  return (
    <svg
      width="45"
      height="50"
      viewBox="0 0 45 50"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 3L40 10V25Q40 38 22 47Q4 38 4 25V10Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M13 24L20 31L32 18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
