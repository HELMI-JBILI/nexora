import { UseFormReturn } from "react-hook-form";
import { ApplicationFormSchema } from "../schema";
import { FieldWrapper, TextInput, Select } from "../../../components/FormFields";
import { Job } from "../../../types";

const CURRENT_STATUS_OPTIONS = [
  { value: "STUDENT", label: "Student" },
  { value: "GRADUATE", label: "Graduate" },
  { value: "EMPLOYED", label: "Currently Employed" },
];

export function StepProfessional({
  form,
  jobs,
}: {
  form: UseFormReturn<ApplicationFormSchema>;
  jobs: Job[];
}) {
  const { register, formState: { errors } } = form;

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <h2 className="font-display text-xl font-semibold text-white">Professional Information</h2>

        <FieldWrapper label="Position Applying For" htmlFor="job_id" error={errors.job_id?.message}>
          <Select id="job_id" {...register("job_id")} error={!!errors.job_id}>
            <option value="">Select a position</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Current Status" htmlFor="current_status" error={errors.current_status?.message}>
          <Select id="current_status" {...register("current_status")} error={!!errors.current_status}>
            <option value="">Select your current status</option>
            {CURRENT_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <div className="grid sm:grid-cols-2 gap-5">
          <FieldWrapper label="Current Position" htmlFor="current_position" optional>
            <TextInput id="current_position" {...register("current_position")} />
          </FieldWrapper>
          <FieldWrapper label="Years of Experience" htmlFor="years_experience" optional>
            <TextInput id="years_experience" type="number" min={0} max={60} step="0.5" {...register("years_experience")} />
          </FieldWrapper>
        </div>

        <FieldWrapper label="Education" htmlFor="education" optional>
          <TextInput id="education" placeholder="e.g. Bachelor's in Computer Science" {...register("education")} />
        </FieldWrapper>

        <div className="grid sm:grid-cols-2 gap-5">
          <FieldWrapper label="University / Institution" htmlFor="university" optional>
            <TextInput id="university" {...register("university")} />
          </FieldWrapper>
          <FieldWrapper label="Degree" htmlFor="degree" optional>
            <TextInput id="degree" {...register("degree")} />
          </FieldWrapper>
        </div>

        <FieldWrapper label="Graduation Year" htmlFor="graduation_year" optional>
          <TextInput id="graduation_year" type="number" min={1950} max={2100} {...register("graduation_year")} />
        </FieldWrapper>
      </div>

      <div className="space-y-5 pt-6 border-t border-white/5">
        <h2 className="font-display text-xl font-semibold text-white">Social &amp; Professional Links</h2>
        <p className="text-sm text-white/40">All links are optional.</p>

        <div className="grid sm:grid-cols-2 gap-5">
          <FieldWrapper label="LinkedIn" htmlFor="linkedin_url" optional error={errors.linkedin_url?.message}>
            <TextInput id="linkedin_url" placeholder="https://linkedin.com/in/..." {...register("linkedin_url")} error={!!errors.linkedin_url} />
          </FieldWrapper>
          <FieldWrapper label="GitHub" htmlFor="github_url" optional error={errors.github_url?.message}>
            <TextInput id="github_url" placeholder="https://github.com/..." {...register("github_url")} error={!!errors.github_url} />
          </FieldWrapper>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <FieldWrapper label="Facebook" htmlFor="facebook_url" optional error={errors.facebook_url?.message}>
            <TextInput id="facebook_url" placeholder="https://facebook.com/..." {...register("facebook_url")} error={!!errors.facebook_url} />
          </FieldWrapper>
          <FieldWrapper label="Portfolio" htmlFor="portfolio_url" optional error={errors.portfolio_url?.message}>
            <TextInput id="portfolio_url" placeholder="https://yourportfolio.com" {...register("portfolio_url")} error={!!errors.portfolio_url} />
          </FieldWrapper>
        </div>
      </div>
    </div>
  );
}
