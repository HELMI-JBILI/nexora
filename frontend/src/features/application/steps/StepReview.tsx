import { UseFormReturn } from "react-hook-form";
import { ApplicationFormSchema } from "../schema";
import { Job, Skill } from "../../../types";

function ReviewRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 py-2 text-sm border-b border-white/5 last:border-0">
      <span className="text-white/40">{label}</span>
      <span className="text-white/80 text-right">{value}</span>
    </div>
  );
}

export function StepReview({
  form,
  jobs,
  skills,
  onEditStep,
}: {
  form: UseFormReturn<ApplicationFormSchema>;
  jobs: Job[];
  skills: Skill[];
  onEditStep: (step: number) => void;
}) {
  const { watch, register, formState: { errors } } = form;
  const values = watch();
  const job = jobs.find((j) => j.id === values.job_id);
  const selectedSkillNames = skills.filter((s) => values.skill_ids?.includes(s.id)).map((s) => s.name);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Review Your Application</h2>
        <p className="mt-1 text-sm text-white/40">Please confirm everything is correct before submitting.</p>
      </div>

      <ReviewSection title="Personal Information" onEdit={() => onEditStep(1)}>
        <ReviewRow label="Name" value={`${values.first_name} ${values.last_name}`} />
        <ReviewRow label="Email" value={values.email} />
        <ReviewRow label="Phone" value={values.phone} />
        <ReviewRow label="Location" value={[values.city, values.country].filter(Boolean).join(", ")} />
      </ReviewSection>

      <ReviewSection title="Professional Information" onEdit={() => onEditStep(2)}>
        <ReviewRow label="Position" value={job?.title} />
        <ReviewRow label="Current Status" value={values.current_status} />
        <ReviewRow label="Experience" value={values.years_experience ? `${values.years_experience} years` : undefined} />
        <ReviewRow label="Education" value={values.education} />
        <ReviewRow label="LinkedIn" value={values.linkedin_url} />
        <ReviewRow label="GitHub" value={values.github_url} />
        <ReviewRow label="Portfolio" value={values.portfolio_url} />
      </ReviewSection>

      <ReviewSection title="Skills" onEdit={() => onEditStep(3)}>
        {selectedSkillNames.length === 0 ? (
          <p className="text-sm text-white/30 py-2">No skills selected.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5 py-2">
            {selectedSkillNames.map((name) => (
              <span key={name} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-white/60">
                {name}
              </span>
            ))}
          </div>
        )}
      </ReviewSection>

      <ReviewSection title={`Projects (${values.projects?.length ?? 0})`} onEdit={() => onEditStep(4)}>
        {(values.projects?.length ?? 0) === 0 ? (
          <p className="text-sm text-white/30 py-2">No projects added.</p>
        ) : (
          values.projects.map((p, i) => <ReviewRow key={i} label={p.name} value={p.role || "—"} />)
        )}
      </ReviewSection>

      <ReviewSection title={`Certificates (${values.certificates?.length ?? 0})`} onEdit={() => onEditStep(5)}>
        {(values.certificates?.length ?? 0) === 0 ? (
          <p className="text-sm text-white/30 py-2">No certificates added.</p>
        ) : (
          values.certificates.map((c, i) => <ReviewRow key={i} label={c.name} value={c.organization || "—"} />)
        )}
      </ReviewSection>

      <ReviewSection title="CV" onEdit={() => onEditStep(6)}>
        <ReviewRow label="File" value={values.cv?.name} />
      </ReviewSection>

      <div className="rounded-xl border border-white/10 bg-ink-900/40 p-5 space-y-4">
        <p className="text-sm text-white/60 leading-relaxed">
          After reviewing your application, shortlisted candidates will be invited to an online
          interview conducted in English.
        </p>
        <p className="text-sm text-white/60 leading-relaxed">
          The initial acceptance or rejection decision will be sent to the email address provided
          in your application.
        </p>

        <label className="flex items-start gap-3 pt-2 cursor-pointer">
          <input
            type="checkbox"
            {...register("consent_given")}
            className="mt-0.5 h-4 w-4 rounded border-white/20 bg-ink-900 text-brand-400 focus-ring"
          />
          <span className="text-sm text-white/70">
            I confirm that the information provided is accurate and I agree to the processing of
            my application for recruitment purposes.
          </span>
        </label>
        {errors.consent_given?.message && (
          <p className="text-xs text-red-400">{String(errors.consent_given.message)}</p>
        )}
      </div>
    </div>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <button type="button" onClick={onEdit} className="text-xs text-brand-400 hover:text-brand-300 focus-ring rounded">
          Edit
        </button>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
