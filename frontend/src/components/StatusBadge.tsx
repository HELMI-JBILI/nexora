import { ApplicationStatus, InterviewStatus } from "../types";

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  PENDING_REVIEW: "bg-amber-500/15 text-amber-300",
  SHORTLISTED: "bg-blue-500/15 text-blue-300",
  REJECTED: "bg-red-500/15 text-red-300",
  INTERVIEW_INVITED: "bg-purple-500/15 text-purple-300",
  INTERVIEW_COMPLETED: "bg-cyan-500/15 text-cyan-300",
  FINAL_ACCEPTED: "bg-emerald-500/15 text-emerald-300",
  FINAL_REJECTED: "bg-red-500/15 text-red-300",
};

const INTERVIEW_STYLES: Record<InterviewStatus, string> = {
  SCHEDULED: "bg-blue-500/15 text-blue-300",
  COMPLETED: "bg-emerald-500/15 text-emerald-300",
  CANCELLED: "bg-white/10 text-white/50",
  NO_SHOW: "bg-red-500/15 text-red-300",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLES[status]}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function InterviewStatusBadge({ status }: { status: InterviewStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${INTERVIEW_STYLES[status]}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}
