
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import App from "../App";
import AdminSetupPage from "../pages/auth/AdminSetupPage";
import AdminPage from "../pages/AdminPage";
import PhysioPage from "../pages/PhysioPage";

import AuthPage from "../pages/auth/AuthPage";
import RoleSelectionPage from "../pages/auth/RoleSelectionPage";
import LandingPage from "../pages/public/LandingPage";

function FoundationPage({ title, description }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-12">
      <section className="sf-card sf-animate-fade-up w-full max-w-xl p-8 text-center sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-600">
          S
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-600">
          SmartFlex
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
          {description}
        </p>

        <Link to="/" className="sf-button mt-7">
          Back to home
        </Link>
      </section>
    </main>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<LandingPage />} />

        <Route path="/admin-setup" element={<AdminSetupPage />} />

        <Route
          path="/select-role"
          element={<RoleSelectionPage />}
        />

        {/* Authentication */}
        <Route path="/login/:role" element={<AuthPage />} />
        <Route path="/signup/:role" element={<AuthPage />} />

        {/* Existing role dashboards */}
        <Route path="/dashboard/user" element={<App />} />

        <Route
          path="/dashboard/physiotherapist"
          element={<PhysioPage />}
        />

        <Route
          path="/dashboard/admin"
          element={<AdminPage />}
        />

        {/* Previous preview URL */}
        <Route
          path="/dashboard-preview"
          element={<Navigate to="/dashboard/user" replace />}
        />

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
