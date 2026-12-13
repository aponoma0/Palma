import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { DataProvider } from "./data/Store";
import { PublicLayout, DashboardLayout, ScrollReset } from "./layouts/Layouts";
import { Landing } from "./pages/Landing";
const Demo = lazy(() =>
  import("./pages/Demo").then((m) => ({ default: m.Demo })),
);
const Summary = lazy(() =>
  import("./pages/Demo").then((m) => ({ default: m.Summary })),
);
const Overview = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Overview })),
);
const Patients = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Patients })),
);
const Profile = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.PatientProfile })),
);
const Programmes = lazy(() =>
  import("./pages/Programmes").then((m) => ({ default: m.Programmes })),
);
const Monitoring = lazy(() =>
  import("./pages/Monitoring").then((m) => ({ default: m.Monitoring })),
);
export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DataProvider>
        <ScrollReset />
        <Suspense
          fallback={
            <div className="loading-screen" role="status">
              palma. / loading workspace
            </div>
          }
        >
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Landing />} />
              <Route path="demo" element={<Demo />} />
              <Route path="demo/summary" element={<Summary />} />
              <Route
                path="*"
                element={
                  <main className="page-width summary-page">
                    <h1>off the grid.</h1>
                    <p>This page doesn’t exist.</p>
                    <Link className="button lime" to="/">
                      Return home
                    </Link>
                  </main>
                }
              />
            </Route>
            <Route path="dashboard" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/:id" element={<Profile />} />
              <Route path="programmes" element={<Programmes />} />
              <Route path="monitoring" element={<Monitoring />} />
            </Route>
          </Routes>
        </Suspense>
      </DataProvider>
    </BrowserRouter>
  );
}
