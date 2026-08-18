import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Facebook,
  Globe,
  FileDown,
  Eye,
  CheckCircle2,
  XCircle,
  CalendarPlus,
} from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchApplicationDetail, updateApplicationStatus, scheduleInterview } from "../../services/adminApi";
import { StatusBadge } from "../../components/StatusBadge";
import { ApplicationStatus } from "../../types";

export function AdminApplicantDetailPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");

  const { data: app, isLoading } = useQuery({
    queryKey: ["application", id],
    queryFn: () => fetchApplicationDetail(id),
  });

  const statusMutation = useMutation({
    mutationFn: (status: ApplicationStatus) => updateApplicationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["application", id] }),
  });

  const interviewMutation = useMutation({
    mutationFn: () =>
      scheduleInterview(id, {
        scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        meeting_url: meetingUrl || undefined,
      }),
    onSuccess: () => {
      setScheduleOpen(false);
      queryClient.invalidateQueries({ queryKey: ["application", id] });
    },
  });

  if (isLoading) {
    return (
      <AdminLayout title="Applicant Details">
        <p className="text-white/40">Loading...</p>
      </AdminLayout>
    );
  }

  if (!app) {
    return (
      <AdminLayout title="Applicant Details">
        <p className="text-white/40">Application not found.</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Applicant Details">
      <Link to="/admin/applications" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white mb-6 focus-ring rounded">
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">{app.first_name} {app.last_name}</h2>
                <p className="text-sm text-white/40 mt-1">{app.application_number} · {app.jobs?.title}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-3 text-sm">
              <InfoRow icon={Mail} label={app.email} />
              <InfoRow icon={Phone} label={app.phone} />
              <InfoRow icon={MapPin} label={[app.city, app.country].filter(Boolean).join(", ")} />
              {app.linkedin_url && <InfoRow icon={Linkedin} label={app.linkedin_url} href={app.linkedin_url} />}
              {app.github_url && <InfoRow icon={Github} label={app.github_url} href={app.github_url} />}
              {app.facebook_url && <InfoRow icon={Facebook} label={app.facebook_url} href={app.facebook_url} />}
              {app.portfolio_url && <InfoRow icon={Globe} label={app.portfolio_url} href={app.portfolio_url} />}
            </div>
          </div>

          <Section title="Professional Information">
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <DetailField label="Current Status" value={app.current_status} />
              <DetailField label="Current Position" value={app.current_position} />
              <DetailField label="Years of Experience" value={app.years_experience ? `${app.years_experience} years` : undefined} />
              <DetailField label="Education" value={app.education} />
              <DetailField label="University" value={app.university} />
              <DetailField label="Degree" value={app.degree} />
              <DetailField label="Graduation Year" value={app.graduation_year} />
            </div>
          </Section>

          <Section title={`Skills (${app.skills?.length ?? 0})`}>
            <div className="flex flex-wrap gap-2">
              {(app.skills ?? []).map((s: any) => (
                <span key={s.id} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">{s.name}</span>
              ))}
              {(app.skills?.length ?? 0) === 0 && <p className="text-sm text-white/30">No skills listed.</p>}
            </div>
          </Section>

          <Section title={`Projects (${app.projects?.length ?? 0})`}>
            <div className="space-y-4">
              {(app.projects ?? []).map((p: any) => (
                <div key={p.id} className="rounded-lg border border-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-white text-sm">{p.name}</p>
                    {p.duration && <span className="text-xs text-white/30">{p.duration}</span>}
                  </div>
                  {p.role && <p className="text-xs text-white/40 mt-0.5">{p.role}{p.team_size ? ` · Team of ${p.team_size}` : ""}</p>}
                  {p.description && <p className="text-sm text-white/50 mt-2">{p.description}</p>}
                  {p.methodology && <p className="text-xs text-white/30 mt-1">Tech/Methodology: {p.methodology}</p>}
                </div>
              ))}
              {(app.projects?.length ?? 0) === 0 && <p className="text-sm text-white/30">No projects listed.</p>}
            </div>
          </Section>

          <Section title={`Certificates (${app.certificates?.length ?? 0})`}>
            <div className="space-y-3">
              {(app.certificates ?? []).map((c: any) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-white/5 p-4">
                  <div>
                    <p className="font-medium text-white text-sm">{c.name}</p>
                    <p className="text-xs text-white/40">{c.organization} {c.date ? `· ${new Date(c.date).toLocaleDateString()}` : ""}</p>
                  </div>
                  {c.file_url && (
                    <a href={c.file_url} target="_blank" rel="noreferrer" className="text-xs text-brand-400 hover:text-brand-300">
                      View File
                    </a>
                  )}
                </div>
              ))}
              {(app.certificates?.length ?? 0) === 0 && <p className="text-sm text-white/30">No certificates listed.</p>}
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
            <h3 className="text-sm font-semibold text-white">CV</h3>
            <div className="mt-4 flex gap-2">
              <a
                href={app.cv_url}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2.5 text-xs font-medium text-white hover:border-white/30 transition-colors focus-ring"
              >
                <Eye className="h-3.5 w-3.5" /> Open CV
              </a>
              <a
                href={app.cv_url}
                download
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white text-ink-950 px-3 py-2.5 text-xs font-semibold hover:bg-white/90 transition-colors focus-ring"
              >
                <FileDown className="h-3.5 w-3.5" /> Download
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-white">Decision</h3>
            <button
              onClick={() => statusMutation.mutate("INTERVIEW_INVITED")}
              disabled={statusMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 px-3 py-2.5 text-xs font-semibold hover:bg-emerald-500/25 transition-colors focus-ring disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Accept for Interview
            </button>
            <button
              onClick={() => statusMutation.mutate("REJECTED")}
              disabled={statusMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-500/15 text-red-300 px-3 py-2.5 text-xs font-semibold hover:bg-red-500/25 transition-colors focus-ring disabled:opacity-50"
            >
              <XCircle className="h-3.5 w-3.5" /> Reject
            </button>
            <button
              onClick={() => setScheduleOpen((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-white hover:border-white/30 transition-colors focus-ring"
            >
              <CalendarPlus className="h-3.5 w-3.5" /> Schedule Interview
            </button>

            {scheduleOpen && (
              <div className="pt-3 space-y-3 border-t border-white/5">
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2 text-xs text-white focus-ring"
                />
                <input
                  type="text"
                  placeholder="Meeting URL"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-ink-900/60 px-3 py-2 text-xs text-white placeholder-white/30 focus-ring"
                />
                <button
                  onClick={() => interviewMutation.mutate()}
                  disabled={interviewMutation.isPending}
                  className="w-full rounded-lg bg-white text-ink-950 px-3 py-2 text-xs font-semibold hover:bg-white/90 transition-colors focus-ring disabled:opacity-50"
                >
                  Confirm Schedule
                </button>
              </div>
            )}
          </div>

          {(app.interviews?.length ?? 0) > 0 && (
            <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
              <h3 className="text-sm font-semibold text-white">Interview History</h3>
              <div className="mt-3 space-y-3">
                {app.interviews.map((iv: any) => (
                  <div key={iv.id} className="text-xs text-white/50 border-b border-white/5 pb-2 last:border-0">
                    <p className="text-white/70">{iv.status}</p>
                    {iv.scheduled_at && <p>{new Date(iv.scheduled_at).toLocaleString()}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
      <h3 className="text-sm font-semibold text-white mb-4">{title}</h3>
      {children}
    </div>
  );
}

function InfoRow({ icon: Icon, label, href }: { icon: React.ComponentType<{ className?: string }>; label: string; href?: string }) {
  const content = (
    <span className="flex items-center gap-2 text-white/60 truncate">
      <Icon className="h-3.5 w-3.5 shrink-0 text-white/30" /> {label}
    </span>
  );
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
      {content}
    </a>
  ) : (
    content
  );
}

function DetailField({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-white/30">{label}</p>
      <p className="text-white/70 mt-0.5">{value}</p>
    </div>
  );
}
