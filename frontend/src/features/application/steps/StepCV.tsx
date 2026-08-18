import { useCallback, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { FileText, Upload, X } from "lucide-react";
import { ApplicationFormSchema } from "../schema";

const MAX_SIZE_MB = 5;

export function StepCV({ form }: { form: UseFormReturn<ApplicationFormSchema> }) {
  const { setValue, watch, formState: { errors }, setError, clearErrors } = form;
  const cv = watch("cv") as File | undefined;
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (file.type !== "application/pdf") {
        setError("cv", { message: "Only PDF files are accepted" });
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError("cv", { message: `File must be smaller than ${MAX_SIZE_MB}MB` });
        return;
      }
      clearErrors("cv");
      setValue("cv", file, { shouldValidate: true });
    },
    [setValue, setError, clearErrors]
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Upload your CV</h2>
        <p className="mt-1 text-sm text-white/40">PDF only, up to {MAX_SIZE_MB}MB.</p>
      </div>

      {!cv ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`relative rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${
            dragActive ? "border-brand-400 bg-brand-500/5" : "border-white/15"
          }`}
        >
          <Upload className="mx-auto h-8 w-8 text-white/30" />
          <p className="mt-4 text-sm text-white/60">
            Drag and drop your CV here, or{" "}
            <label className="text-brand-400 hover:text-brand-300 cursor-pointer underline underline-offset-2">
              browse files
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          </p>
          <p className="mt-1 text-xs text-white/30">PDF only · Max {MAX_SIZE_MB}MB</p>
        </div>
      ) : (
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-ink-900/40 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400 shrink-0">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{cv.name}</p>
            <p className="text-xs text-white/40">{(cv.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button
            type="button"
            onClick={() => setValue("cv", null as any, { shouldValidate: true })}
            className="text-white/30 hover:text-red-400 transition-colors focus-ring rounded p-1.5"
            aria-label="Remove CV"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errors.cv?.message && <p className="text-xs text-red-400">{String(errors.cv.message)}</p>}
    </div>
  );
}
