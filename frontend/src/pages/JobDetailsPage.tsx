import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, GraduationCap, Languages, CheckCircle2 } from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";
import { fetchJobBySlug } from "../services/publicApi";

export function JobDetailsPage() {
  const { slug = "" } = useParams();
  const { data: job, isLoading, isError } = useQuery({
    queryKey: ["job", slug],
    queryFn: () => fetchJobBySlug(slug),
  });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-6 py-24 animate-pulse space-y-4">
          <div className="h-8 w-2/3 rounded bg-white/10" />
          <div className="h-4 w-full rounded bg-white/5" />
          <div className="h-4 w-5/6 rounded bg-white/5" />
        </div>
      </PublicLayout>
    );
  }

  if (isError || !job) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h1 className="font-display text-2xl font-semibold text-white">Position not found</h1>
          <p className="mt-3 text-white/50">This position may no longer be open.</p>
          <Link to="/jobs" className="mt-6 inline-block text-brand-400 hover:text-brand-300">
            View all open positions →
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <article className="mx-auto max-w-4xl px-6 py-20">
        <div className="flex flex-wrap items-center gap-3 text-xs text-white/40">
          {job.work_mode && (
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.work_mode}</span>
          )}
          {job.experience_level && <span>{job.experience_level}</span>}
        </div>

        <h1 className="mt-4 font-display text-4xl font-semibold text-white">{job.title}</h1>
        <p className="mt-5 text-white/60 leading-relaxed max-w-2xl">{job.description}</p>

        <div className="mt-10 grid md:grid-cols-2 gap-10">
          <section>
            <h2 className="font-display text-lg font-semibold text-white">Responsibilities</h2>
            <ul className="mt-4 space-y-2.5">
              {job.responsibilities.map((r) => (
                <li key={r} className="flex items-start gap-2 text-sm text-white/60">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-brand-400 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-white">Required Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.requirements.map((skill) => (
                <span key={skill} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">
                  {skill}
                </span>
              ))}
            </div>

            {job.preferred_skills.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-semibold text-white/70">Preferred</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.preferred_skills.map((skill) => (
                    <span key={skill} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/50">
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 gap-6">
          {job.education && (
            <div className="rounded-2xl border border-white/10 p-5">
              <GraduationCap className="h-4 w-4 text-brand-400" />
              <p className="mt-2 text-sm font-semibold text-white">Education</p>
              <p className="mt-1 text-sm text-white/50">{job.education}</p>
            </div>
          )}
          {job.languages.length > 0 && (
            <div className="rounded-2xl border border-white/10 p-5">
              <Languages className="h-4 w-4 text-brand-400" />
              <p className="mt-2 text-sm font-semibold text-white">Languages</p>
              <p className="mt-1 text-sm text-white/50">{job.languages.join(", ")}</p>
            </div>
          )}
        </div>

        <section className="mt-10 rounded-2xl border border-white/10 bg-ink-900/40 p-6">
          <h2 className="font-display text-lg font-semibold text-white">Recruitment Process</h2>
          <p className="mt-2 text-sm text-white/50 leading-relaxed">
            After reviewing your application, shortlisted candidates will be invited to an online
            interview conducted in English. The initial decision will be sent to the email address
            provided in your application.
          </p>
        </section>

        <div className="mt-10">
          <Link
            to={`/apply/${job.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-white text-ink-950 px-6 py-3.5 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
          >
            Apply for this Position <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </PublicLayout>
  );
}
