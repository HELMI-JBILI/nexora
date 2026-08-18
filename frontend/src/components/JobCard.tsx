import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Code2, ShieldCheck, ClipboardList } from "lucide-react";
import { Job } from "../types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "software-developer": Code2,
  "network-cybersecurity-engineer": ShieldCheck,
  "project-manager": ClipboardList,
};

export function JobCard({ job }: { job: Job }) {
  const Icon = ICONS[job.slug] ?? Code2;

  return (
    <div className="group relative rounded-2xl border border-white/10 bg-ink-900/60 p-7 flex flex-col transition-colors hover:border-brand-400/40">
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
          <Icon className="h-5 w-5" />
        </span>
        {job.work_mode && (
          <span className="flex items-center gap-1 text-xs text-white/40">
            <MapPin className="h-3 w-3" /> {job.work_mode}
          </span>
        )}
      </div>

      <h3 className="mt-5 font-display text-xl font-semibold text-white">{job.title}</h3>
      <p className="mt-2 text-sm text-white/50 leading-relaxed line-clamp-3">{job.short_description}</p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {job.requirements.slice(0, 4).map((skill) => (
          <span key={skill} className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-white/60">
            {skill}
          </span>
        ))}
        {job.requirements.length > 4 && (
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-white/40">
            +{job.requirements.length - 4} more
          </span>
        )}
      </div>

      {job.experience_level && (
        <p className="mt-4 text-xs text-white/40">{job.experience_level}</p>
      )}

      <div className="mt-6 flex items-center gap-3 pt-5 border-t border-white/5">
        <Link
          to={`/jobs/${job.slug}`}
          className="text-sm text-white/70 hover:text-white transition-colors focus-ring rounded"
        >
          View Details
        </Link>
        <Link
          to={`/apply/${job.slug}`}
          className="ml-auto inline-flex items-center gap-1 rounded-full bg-white text-ink-950 px-4 py-2 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
        >
          Apply <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
