import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchJobs } from "../../services/publicApi";

export function AdminJobsPage() {
  const { data: jobs = [], isLoading } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs });

  return (
    <AdminLayout title="Jobs">
      <p className="text-sm text-white/40 mb-6">
        Positions currently visible on the public site. Editing jobs from the dashboard is planned
        for a future release — for now, manage job content directly in the <code className="text-white/60">jobs</code> table in Supabase.
      </p>

      <div className="grid md:grid-cols-2 gap-4">
        {isLoading && <p className="text-white/30">Loading jobs...</p>}
        {jobs.map((job) => (
          <div key={job.id} className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">{job.title}</h3>
              <span className={`text-[11px] rounded-full px-2.5 py-1 ${job.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/40"}`}>
                {job.active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="mt-2 text-sm text-white/50">{job.short_description}</p>
            <p className="mt-3 text-xs text-white/30">{job.requirements.length} required skills · slug: {job.slug}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
