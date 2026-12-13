import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Activity,
  Camera,
  Globe,
  Menu,
  X,
  Trash2,
} from "lucide-react";
import { Wordmark, Modal } from "../components/UI";
import { useStore } from "../data/Store";
export function ScrollReset() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(hash.slice(1)))
          ?.scrollIntoView(),
      );
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
export function PublicLayout() {
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setMenu(false), [pathname]);
  return (
    <div className="public-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="public-header">
        <Wordmark />
        <button
          className="icon-button menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav
          className={menu ? "open" : ""}
          aria-label="Main navigation"
          onClick={() => setMenu(false)}
        >
          <Link to="/#product">Product</Link>
          <Link to="/#technology">Technology</Link>
          <Link to="/#clinics">For Clinics</Link>
          <Link to="/#pilot">Request a Pilot</Link>
          <Link className="button lime compact" to="/demo">
            Live Demo
          </Link>
        </nav>
      </header>
      <div id="main-content">
        <Outlet />
      </div>
      <footer className="footer page-width">
        <div className="footer-top">
          <Wordmark />
          <p>
            A closer connection.
            <br />A different kind of care.
          </p>
          <div>
            <Link to="/#product">Product</Link>
            <Link to="/#technology">Technology</Link>
            <Link to="/#clinics">For Clinics</Link>
            <Link to="/demo">Live Demo</Link>
            <Link to="/dashboard">Therapist Dashboard</Link>
            <Link to="/#privacy">Privacy information</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>palma. / rehabilitation, reimagined.</span>
          <span>
            Prototype · Not a medical device or clinical assessment tool.
          </span>
        </div>
      </footer>
    </div>
  );
}
const nav = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/dashboard/patients", "Patients", Users],
  ["/dashboard/programmes", "Programmes", ClipboardList],
  ["/dashboard/monitoring", "Monitoring", Activity],
] as const;
export function DashboardLayout() {
  const { warning, clear } = useStore();
  const [confirm, setConfirm] = useState(false),
    [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setMenu(false), [pathname]);
  return (
    <div className="dashboard-shell">
      <a className="skip-link" href="#dashboard-main">
        Skip to content
      </a>
      <button
        className="dashboard-menu icon-button"
        aria-label="Toggle dashboard navigation"
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <Wordmark />
        <span className="sidebar-label eyebrow">Clinic workspace</span>
        <nav aria-label="Dashboard navigation">
          {nav.map(([to, label, Icon]) => (
            <NavLink end={to === "/dashboard"} key={to} to={to}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/demo">
            <Camera size={18} />
            Live Demo
          </Link>
          <Link to="/">
            <Globe size={18} />
            Back to Website
          </Link>
          <button onClick={() => setConfirm(true)}>
            <Trash2 size={16} />
            Clear Demo Data
          </button>
          <span className="small muted">
            A preview of connected care.
            <br />
            All patient identities are fictional.
          </span>
        </div>
      </aside>
      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <span className="eyebrow">Palma / demonstration clinic</span>
          <span className="clinic-avatar" aria-label="Demo clinic">
            DC
          </span>
        </header>
        <div className="demo-banner">
          Demonstration workspace · Fictional patient records. Explicitly saved
          live demos are labelled separately.
        </div>
        {warning && (
          <div role="status" className="notice">
            {warning}
          </div>
        )}
        <main id="dashboard-main">
          <Outlet />
        </main>
      </div>
      {confirm && (
        <Modal title="Clear demo data?" onClose={() => setConfirm(false)}>
          <p>
            This removes saved anonymous sessions, edited notes, programmes and
            reviews from this browser, then restores the fictional dataset.
          </p>
          <div className="actions">
            <button
              className="button dark"
              onClick={() => {
                clear();
                setConfirm(false);
              }}
            >
              Clear and restore
            </button>
            <button className="button border" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
