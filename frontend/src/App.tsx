import { Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { JobsPage } from "./pages/JobsPage";
import { JobDetailsPage } from "./pages/JobDetailsPage";
import { ApplicationFormPage } from "./pages/ApplicationFormPage";
import { SuccessPage } from "./pages/SuccessPage";
import { NotFoundPage } from "./pages/NotFoundPage";

import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminApplicationsPage } from "./pages/admin/AdminApplicationsPage";
import { AdminApplicantDetailPage } from "./pages/admin/AdminApplicantDetailPage";
import { AdminInterviewsPage } from "./pages/admin/AdminInterviewsPage";
import { AdminJobsPage } from "./pages/admin/AdminJobsPage";
import { AdminSkillsPage } from "./pages/admin/AdminSkillsPage";
import { AdminCertificatesPage } from "./pages/admin/AdminCertificatesPage";
import { AdminEmailLogsPage } from "./pages/admin/AdminEmailLogsPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { RequireAdmin } from "./components/RequireAdmin";

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route path="/" element={<HomePage />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/jobs/:slug" element={<JobDetailsPage />} />
      <Route path="/apply/success" element={<SuccessPage />} />
      <Route path="/apply/:slug" element={<ApplicationFormPage />} />
      <Route path="/apply" element={<ApplicationFormPage />} />

      {/* Admin */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
      <Route path="/admin/dashboard" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
      <Route path="/admin/applications" element={<RequireAdmin><AdminApplicationsPage /></RequireAdmin>} />
      <Route path="/admin/applications/:id" element={<RequireAdmin><AdminApplicantDetailPage /></RequireAdmin>} />
      <Route path="/admin/interviews" element={<RequireAdmin><AdminInterviewsPage /></RequireAdmin>} />
      <Route path="/admin/jobs" element={<RequireAdmin><AdminJobsPage /></RequireAdmin>} />
      <Route path="/admin/skills" element={<RequireAdmin><AdminSkillsPage /></RequireAdmin>} />
      <Route path="/admin/certificates" element={<RequireAdmin><AdminCertificatesPage /></RequireAdmin>} />
      <Route path="/admin/email-logs" element={<RequireAdmin><AdminEmailLogsPage /></RequireAdmin>} />
      <Route path="/admin/settings" element={<RequireAdmin><AdminSettingsPage /></RequireAdmin>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
