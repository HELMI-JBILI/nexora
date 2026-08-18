import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";
import { fetchJobs, fetchSkills, submitApplication } from "../services/publicApi";
import { extractErrorMessage } from "../lib/api";
import { applicationFormSchema, ApplicationFormSchema, STEP_FIELDS, STEPS } from "../features/application/schema";
import { StepIndicator } from "../features/application/StepIndicator";
import { StepPersonal } from "../features/application/steps/StepPersonal";
import { StepProfessional } from "../features/application/steps/StepProfessional";
import { StepSkills } from "../features/application/steps/StepSkills";
import { StepProjects } from "../features/application/steps/StepProjects";
import { StepCertificates } from "../features/application/steps/StepCertificates";
import { StepCV } from "../features/application/steps/StepCV";
import { StepReview } from "../features/application/steps/StepReview";

export function ApplicationFormPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: jobs = [] } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs });
  const { data: skills = [] } = useQuery({ queryKey: ["skills"], queryFn: fetchSkills });

  const form = useForm<ApplicationFormSchema>({
    resolver: zodResolver(applicationFormSchema) as any,
    defaultValues: {
      skill_ids: [],
      projects: [],
      certificates: [],
      cv: undefined,
      consent_given: false as unknown as true,
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (slug && jobs.length > 0) {
      const match = jobs.find((j) => j.slug === slug);
      if (match) form.setValue("job_id", match.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, jobs]);

  const mutation = useMutation({
    mutationFn: submitApplication,
    onSuccess: (result) => {
      navigate("/apply/success", { state: { applicationNumber: result.applicationNumber } });
    },
    onError: (err) => setSubmitError(extractErrorMessage(err)),
  });

  async function goNext() {
    const fields = STEP_FIELDS[step];
    const valid = fields.length === 0 ? true : await form.trigger(fields as any);
    if (!valid) return;
    setStep((s) => Math.min(s + 1, STEPS.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onSubmit(values: ApplicationFormSchema) {
    setSubmitError(null);
    mutation.mutate(values as any);
  }

  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold text-white">Apply to Nivzora</h1>
        <p className="mt-2 text-white/50">Complete the steps below to submit your application.</p>

        <div className="mt-8">
          <StepIndicator currentStep={step} />
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-10 rounded-2xl border border-white/10 bg-ink-900/30 p-6 sm:p-8"
        >
          {step === 1 && <StepPersonal form={form} />}
          {step === 2 && <StepProfessional form={form} jobs={jobs} />}
          {step === 3 && <StepSkills form={form} skills={skills} />}
          {step === 4 && <StepProjects form={form} />}
          {step === 5 && <StepCertificates form={form} />}
          {step === 6 && <StepCV form={form} />}
          {step === 7 && <StepReview form={form} jobs={jobs} skills={skills} onEditStep={setStep} />}

          {submitError && (
            <p className="mt-6 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
              {submitError}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/5">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-white/70 hover:border-white/30 disabled:opacity-30 disabled:pointer-events-none transition-colors focus-ring"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {step < STEPS.length ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-ink-950 px-5 py-2.5 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-ink-950 px-5 py-2.5 text-sm font-semibold hover:bg-white/90 disabled:opacity-60 transition-colors focus-ring"
              >
                {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {mutation.isPending ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </form>
      </section>
    </PublicLayout>
  );
}
