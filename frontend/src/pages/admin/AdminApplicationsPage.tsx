import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Eye, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchApplications, fetchApplications as _fa, updateApplicationStatus } from "../../services/adminApi";
import { fetchJobs } from "../../services/publicApi";
import { StatusBadge } from "../../components/StatusBadge";
import { ApplicationStatus, CurrentStatus } from "../../types";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "PENDING_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "INTERVIEW_INVITED",
  "INTERVIEW_COMPLETED",
  "FINAL_ACCEPTED",
  "FINAL_REJECTED",
];

const CURRENT_STATUS_OPTIONS: CurrentStatus[] = ["STUDENT", "GRADUATE", "EMPLOYED"];

export function AdminApplicationsPage() {
  const [search, setSearch] = useState("");
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [currentStatus, setCurrentStatus] = useState<CurrentStatus | "">("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const { data: jobs = [] } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs });

  const { data, isLoading } = useQuery({
    queryKey: ["applications", { search, jobId, status, currentStatus, sort, page }],
    queryFn: () =>
      fetchApplications({
        search: search || undefined,
        job_id: jobId || undefined,
        status: status || undefined,
        current_status: currentStatus || undefined,
        sort,
        page,
        page_size: pageSize,
      }),
  });

  const queryClient = useQueryClient();
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) => updateApplicationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });

  const total = data?.meta.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <AdminLayout title="Applications">
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, or application number..."
            className="w-full rounded-lg border border-white/10 bg-ink-900/60 pl-9 pr-3 py-2.5 text-sm text-white placeholder-white/30 focus-ring"
          />
        </div>

        <select
          value={jobId}
          onChange={(e) => { setJobId(e.target.value); setPage(1); }}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2.5 text-sm text-white focus-ring"
        >
          <option value="">All Positions</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value as ApplicationStatus | ""); setPage(1); }}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2.5 text-sm text-white focus-ring"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
        </select>

        <select
          value={currentStatus}
          onChange={(e) => { setCurrentStatus(e.target.value as CurrentStatus | ""); setPage(1); }}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2.5 text-sm text-white focus-ring"
        >
          <option value="">Any Current Status</option>
          {CURRENT_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
          className="rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2.5 text-sm text-white focus-ring"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      <div className="rounded-2xl border border-white/10 bg-ink-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-white/40">
                <th className="px-5 py-3 font-medium">Applicant</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Position</th>
                <th className="px-5 py-3 font-medium">Experience</th>
                <th className="px-5 py-3 font-medium">Current Status</th>
                <th className="px-5 py-3 font-medium">Application Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-white/30">Loading applications...</td>
                </tr>
              )}
              {!isLoading && (data?.items.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-white/30">No applications match your filters.</td>
                </tr>
              )}
              {data?.items.map((app) => (
                <tr key={app.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 text-white">{app.first_name} {app.last_name}</td>
                  <td className="px-5 py-3.5 text-white/60">{app.email}</td>
                  <td className="px-5 py-3.5 text-white/60">{app.jobs?.title}</td>
                  <td className="px-5 py-3.5 text-white/60">{app.years_experience ? `${app.years_experience} yrs` : "—"}</td>
                  <td className="px-5 py-3.5 text-white/60">{app.current_status}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                  <td className="px-5 py-3.5 text-white/40">{new Date(app.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/applications/${app.id}`}
                        className="p-1.5 rounded-md text-white/50 hover:text-white hover:bg-white/5 transition-colors focus-ring"
                        aria-label="View application"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => statusMutation.mutate({ id: app.id, status: "INTERVIEW_INVITED" })}
                        disabled={statusMutation.isPending}
                        className="p-1.5 rounded-md text-white/50 hover:text-emerald-400 hover:bg-white/5 transition-colors focus-ring disabled:opacity-40"
                        aria-label="Accept for interview"
                        title="Accept for Interview"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => statusMutation.mutate({ id: app.id, status: "REJECTED" })}
                        disabled={statusMutation.isPending}
                        className="p-1.5 rounded-md text-white/50 hover:text-red-400 hover:bg-white/5 transition-colors focus-ring disabled:opacity-40"
                        aria-label="Reject application"
                        title="Reject"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-white/5 text-xs text-white/40">
          <span>{total} total applications</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-md hover:bg-white/5 disabled:opacity-30 focus-ring"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-md hover:bg-white/5 disabled:opacity-30 focus-ring"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
