import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchEmailLogs } from "../../services/adminApi";

const STATUS_STYLES: Record<string, string> = {
  SENT: "bg-emerald-500/15 text-emerald-300",
  FAILED: "bg-red-500/15 text-red-300",
  QUEUED: "bg-amber-500/15 text-amber-300",
};

export function AdminEmailLogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ["email-logs", page], queryFn: () => fetchEmailLogs(page) });

  return (
    <AdminLayout title="Email Logs">
      <div className="rounded-2xl border border-white/10 bg-ink-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-white/40">
                <th className="px-5 py-3 font-medium">Recipient</th>
                <th className="px-5 py-3 font-medium">Applicant</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Sent At</th>
                <th className="px-5 py-3 font-medium">Error</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-white/30">Loading email logs...</td></tr>
              )}
              {!isLoading && (data?.items?.length ?? 0) === 0 && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-white/30">No emails sent yet.</td></tr>
              )}
              {data?.items?.map((log: any) => (
                <tr key={log.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 text-white/70">{log.recipient}</td>
                  <td className="px-5 py-3.5 text-white/50">
                    {log.applications ? `${log.applications.first_name} ${log.applications.last_name}` : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-white/50">{log.type.replace(/_/g, " ")}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLES[log.status]}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-white/40">
                    {log.sent_at ? new Date(log.sent_at).toLocaleString() : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-red-300/70 max-w-[200px] truncate">{log.error_message ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data?.meta && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/5 text-xs text-white/40">
            <span>{data.meta.total} total emails</span>
            <div className="flex items-center gap-3">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="disabled:opacity-30">Previous</button>
              <span>Page {page}</span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * data.meta.pageSize >= data.meta.total}
                className="disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
