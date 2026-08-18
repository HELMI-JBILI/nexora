import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Video, ExternalLink } from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchInterviews, updateInterview } from "../../services/adminApi";
import { InterviewStatusBadge } from "../../components/StatusBadge";
import { InterviewStatus } from "../../types";

const STATUS_OPTIONS: InterviewStatus[] = ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export function AdminInterviewsPage() {
  const { data: interviews = [], isLoading } = useQuery({ queryKey: ["interviews"], queryFn: fetchInterviews });
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const mutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateInterview(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      setEditingId(null);
    },
  });

  return (
    <AdminLayout title="Interview Management">
      <div className="rounded-2xl border border-white/10 bg-ink-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-white/40">
                <th className="px-5 py-3 font-medium">Candidate</th>
                <th className="px-5 py-3 font-medium">Position</th>
                <th className="px-5 py-3 font-medium">Scheduled</th>
                <th className="px-5 py-3 font-medium">Meeting</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-white/30">Loading interviews...</td></tr>
              )}
              {!isLoading && interviews.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-white/30">No interviews scheduled yet.</td></tr>
              )}
              {interviews.map((iv) => (
                <tr key={iv.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <Link to={`/admin/applications/${iv.application_id}`} className="text-white hover:text-brand-400 transition-colors">
                      {iv.applications?.first_name} {iv.applications?.last_name}
                    </Link>
                    <p className="text-xs text-white/30">{iv.applications?.application_number}</p>
                  </td>
                  <td className="px-5 py-3.5 text-white/60">{iv.applications?.jobs?.title}</td>
                  <td className="px-5 py-3.5 text-white/60">
                    {iv.scheduled_at ? new Date(iv.scheduled_at).toLocaleString() : "Not set"}
                  </td>
                  <td className="px-5 py-3.5">
                    {iv.meeting_url ? (
                      <a href={iv.meeting_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-400 hover:text-brand-300 text-xs">
                        <Video className="h-3.5 w-3.5" /> Join <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-white/20 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5"><InterviewStatusBadge status={iv.status} /></td>
                  <td className="px-5 py-3.5">
                    <select
                      value={iv.status}
                      onChange={(e) => mutation.mutate({ id: iv.id, payload: { status: e.target.value } })}
                      className="rounded-md border border-white/10 bg-ink-900/60 px-2 py-1.5 text-xs text-white focus-ring"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-xs text-white/30">
        To schedule a new interview, open a candidate's profile from the Applications page and use
        the "Schedule Interview" action.
      </p>
    </AdminLayout>
  );
}
