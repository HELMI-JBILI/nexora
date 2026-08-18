import { useAdminAuth } from "../../hooks/useAdminAuth";
import { AdminLayout } from "../../layouts/AdminLayout";

export function AdminSettingsPage() {
  const { user } = useAdminAuth();

  return (
    <AdminLayout title="Settings">
      <div className="max-w-lg rounded-2xl border border-white/10 bg-ink-900/40 p-6">
        <h3 className="text-sm font-semibold text-white">Account</h3>
        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className="text-xs text-white/30">Email</p>
            <p className="text-white/70 mt-0.5">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-white/30">Role</p>
            <p className="text-white/70 mt-0.5">{user?.role}</p>
          </div>
        </div>
      </div>

      <div className="max-w-lg rounded-2xl border border-white/10 bg-ink-900/40 p-6 mt-6">
        <h3 className="text-sm font-semibold text-white">Platform</h3>
        <p className="mt-2 text-sm text-white/40">
          File size limits, email sender, and other configuration are managed via backend
          environment variables (<code className="text-white/60">MAX_CV_SIZE_MB</code>,{" "}
          <code className="text-white/60">EMAIL_FROM</code>, etc.). Contact your system
          administrator to change these.
        </p>
      </div>
    </AdminLayout>
  );
}
