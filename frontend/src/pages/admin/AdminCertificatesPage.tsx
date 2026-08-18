import { AdminLayout } from "../../layouts/AdminLayout";

export function AdminCertificatesPage() {
  return (
    <AdminLayout title="Certificates">
      <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-8 text-center">
        <p className="text-white/60">
          Certificates are attached to individual candidate applications.
        </p>
        <p className="mt-2 text-sm text-white/40">
          Open a candidate's profile from the Applications page to view their submitted certificates.
        </p>
      </div>
    </AdminLayout>
  );
}
