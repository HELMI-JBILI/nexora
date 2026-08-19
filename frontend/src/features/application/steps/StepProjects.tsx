import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { ApplicationFormSchema } from "../schema";
import { FieldWrapper, TextInput, TextArea } from "../../../components/FormFields";

export function StepProjects({ form }: { form: UseFormReturn<ApplicationFormSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "projects" });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Project Experience</h2>
        <p className="mt-1 text-sm text-white/40">
          Add relevant projects — especially important for Project Manager applicants (aim for at least three).
        </p>
      </div>

      {fields.length === 0 && (
        <p className="rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-white/30">
          No projects added yet.
        </p>
      )}

      <div className="space-y-5">
        {fields.map((field, index) => (
          <div key={field.id} className="rounded-xl border border-white/10 bg-ink-900/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white/40">Project {index + 1}</span>
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-white/30 hover:text-red-400 transition-colors focus-ring rounded p-1"
                aria-label={`Remove project ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <FieldWrapper
                label="Project Name"
                htmlFor={`projects.${index}.name`}
                error={errors.projects?.[index]?.name?.message}
              >
                <TextInput id={`projects.${index}.name`} {...register(`projects.${index}.name`)} error={!!errors.projects?.[index]?.name} />
              </FieldWrapper>
              <FieldWrapper label="Role" htmlFor={`projects.${index}.role`} optional>
                <TextInput id={`projects.${index}.role`} {...register(`projects.${index}.role`)} />
              </FieldWrapper>
            </div>

            <FieldWrapper label="Description" htmlFor={`projects.${index}.description`} optional>
              <TextArea id={`projects.${index}.description`} {...register(`projects.${index}.description`)} rows={3} />
            </FieldWrapper>

            <div className="grid sm:grid-cols-3 gap-4">
              <FieldWrapper label="Technologies / Methodology" htmlFor={`projects.${index}.methodology`} optional>
                <TextInput id={`projects.${index}.methodology`} placeholder="e.g. Scrum, React" {...register(`projects.${index}.methodology`)} />
              </FieldWrapper>
              <FieldWrapper label="Duration" htmlFor={`projects.${index}.duration`} optional>
                <TextInput id={`projects.${index}.duration`} placeholder="e.g. 6 months" {...register(`projects.${index}.duration`)} />
              </FieldWrapper>
              <FieldWrapper label="Team Size" htmlFor={`projects.${index}.team_size`} optional>
                <TextInput id={`projects.${index}.team_size`} type="number" min={1} {...register(`projects.${index}.team_size`)} />
              </FieldWrapper>
            </div>

            <FieldWrapper
              label="Project URL"
              htmlFor={`projects.${index}.project_url`}
              optional
              error={errors.projects?.[index]?.project_url?.message}
            >
              <TextInput id={`projects.${index}.project_url`} placeholder="https://..." {...register(`projects.${index}.project_url`)} />
            </FieldWrapper>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          append({ name: "", role: "", description: "", methodology: "", duration: "", project_url: "" })
        }
        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-white hover:border-white/30 transition-colors focus-ring"
      >
        <Plus className="h-4 w-4" /> Add Another Project
      </button>
    </div>
  );
}
