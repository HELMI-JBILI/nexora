import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2, Upload } from "lucide-react";
import { ApplicationFormSchema } from "../schema";
import { FieldWrapper, TextInput } from "../../../components/FormFields";

export function StepCertificates({ form }: { form: UseFormReturn<ApplicationFormSchema> }) {
  const { register, control, setValue, watch, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "certificates" });
  const certificates = watch("certificates");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Certificates</h2>
        <p className="mt-1 text-sm text-white/40">Add any relevant certifications (PMP, Scrum, Azure, etc.).</p>
      </div>

      {fields.length === 0 && (
        <p className="rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-white/30">
          No certificates added yet.
        </p>
      )}

      <div className="space-y-5">
        {fields.map((field, index) => (
          <div key={field.id} className="rounded-xl border border-white/10 bg-ink-900/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white/40">Certificate {index + 1}</span>
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-white/30 hover:text-red-400 transition-colors focus-ring rounded p-1"
                aria-label={`Remove certificate ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <FieldWrapper
                label="Certificate Name"
                htmlFor={`certificates.${index}.name`}
                error={errors.certificates?.[index]?.name?.message}
              >
                <TextInput id={`certificates.${index}.name`} {...register(`certificates.${index}.name`)} error={!!errors.certificates?.[index]?.name} />
              </FieldWrapper>
              <FieldWrapper label="Issuing Organization" htmlFor={`certificates.${index}.organization`} optional>
                <TextInput id={`certificates.${index}.organization`} {...register(`certificates.${index}.organization`)} />
              </FieldWrapper>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <FieldWrapper label="Date" htmlFor={`certificates.${index}.date`} optional>
                <TextInput id={`certificates.${index}.date`} type="date" {...register(`certificates.${index}.date`)} />
              </FieldWrapper>
              <FieldWrapper label="Certificate URL" htmlFor={`certificates.${index}.url`} optional>
                <TextInput id={`certificates.${index}.url`} placeholder="https://..." {...register(`certificates.${index}.url`)} />
              </FieldWrapper>
            </div>

            <FieldWrapper label="Certificate File" htmlFor={`certificates.${index}.file`} optional>
              <label className="flex items-center gap-2 rounded-lg border border-dashed border-white/15 px-3.5 py-2.5 text-sm text-white/50 hover:border-white/30 transition-colors cursor-pointer">
                <Upload className="h-4 w-4" />
                {certificates?.[index]?.file?.name ?? "Upload PDF, JPG, or PNG"}
                <input
                  id={`certificates.${index}.file`}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => setValue(`certificates.${index}.file`, e.target.files?.[0] ?? null)}
                />
              </label>
            </FieldWrapper>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => append({ name: "", organization: "", date: "", url: "", file: null })}
        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-white hover:border-white/30 transition-colors focus-ring"
      >
        <Plus className="h-4 w-4" /> Add Another Certificate
      </button>
    </div>
  );
}
