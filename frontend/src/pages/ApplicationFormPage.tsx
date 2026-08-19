import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

import { PublicLayout } from "../layouts/PublicLayout";
import {
  fetchJobs,
  fetchSkills,
  submitApplication,
} from "../services/publicApi";
import { extractErrorMessage } from "../lib/api";

import {
  applicationFormSchema,
  ApplicationFormSchema,
  STEP_FIELDS,
  STEPS,
} from "../features/application/schema";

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

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: fetchJobs,
  });

  const { data: skills = [] } = useQuery({
    queryKey: ["skills"],
    queryFn: fetchSkills,
  });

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
    if (!slug || jobs.length === 0) return;

    const match = jobs.find((job) => job.slug === slug);

    if (match) {
      form.setValue("job_id", match.id);
    }
  }, [slug, jobs, form]);

  const mutation = useMutation({
    mutationFn: submitApplication,

    onSuccess: (result) => {
      navigate("/apply/success", {
        state: {
          applicationNumber: result.applicationNumber,
        },
      });
    },

    onError: (error) => {
      setSubmitError(extractErrorMessage(error));
    },
  });

  async function goNext() {
    setSubmitError(null);

    const fields = STEP_FIELDS[step];

    const valid =
      fields.length === 0
        ? true
        : await form.trigger(fields as any);

    if (!valid) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setStep((currentStep) =>
      Math.min(currentStep + 1, STEPS.length)
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function goBack() {
    setSubmitError(null);

    setStep((currentStep) =>
      Math.max(currentStep - 1, 1)
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function onSubmit(values: ApplicationFormSchema) {
    console.log("✅ FORM SUBMITTED:", values);

    setSubmitError(null);

    mutation.mutate(values as any);
  }

  function onInvalidSubmit(validationErrors: any) {
    console.error(
      "❌ FORM VALIDATION ERRORS:",
      validationErrors
    );

    setSubmitError(
      "Please check the form. Some required information is missing or invalid."
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <PublicLayout>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold text-white">
          Apply to Nexora
        </h1>

        <p className="mt-2 text-white/50">
          Complete the steps below to submit your application.
        </p>

        <div className="mt-8">
          <StepIndicator currentStep={step} />
        </div>

        <form
          noValidate
          onSubmit={form.handleSubmit(
            onSubmit,
            onInvalidSubmit
          )}
          className="mt-10 rounded-2xl border border-white/10 bg-ink-900/30 p-6 sm:p-8"
        >
          {step === 1 && (
            <StepPersonal form={form} />
          )}

          {step === 2 && (
            <StepProfessional
              form={form}
              jobs={jobs}
            />
          )}

          {step === 3 && (
            <StepSkills
              form={form}
              skills={skills}
            />
          )}

          {step === 4 && (
            <StepProjects form={form} />
          )}

          {step === 5 && (
            <StepCertificates form={form} />
          )}

          {step === 6 && (
            <StepCV form={form} />
          )}

          {step === 7 && (
            <StepReview
              form={form}
              jobs={jobs}
              skills={skills}
              onEditStep={setStep}
            />
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {submitError}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 1 || mutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:border-white/30 disabled:pointer-events-none disabled:opacity-30 focus-ring"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < STEPS.length ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-white/90 focus-ring"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-white/90 disabled:opacity-60 focus-ring"
              >
                {mutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {mutation.isPending
                  ? "Submitting..."
                  : "Submit Application"}
              </button>
            )}
          </div>
        </form>
      </section>
    </PublicLayout>
  );
}