import { Check } from "lucide-react";
import { STEPS } from "./schema";

export function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/40">
          Step {currentStep} of {STEPS.length}
        </span>
        <span className="text-xs text-white/40">{STEPS[currentStep - 1]}</span>
      </div>
      <div className="flex gap-1.5">
        {STEPS.map((label, idx) => {
          const stepNum = idx + 1;
          const done = stepNum < currentStep;
          const active = stepNum === currentStep;
          return (
            <div
              key={label}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                done || active ? "bg-brand-400" : "bg-white/10"
              }`}
            />
          );
        })}
      </div>
      <div className="hidden md:flex justify-between mt-3">
        {STEPS.map((label, idx) => {
          const stepNum = idx + 1;
          const done = stepNum < currentStep;
          const active = stepNum === currentStep;
          return (
            <div key={label} className="flex flex-col items-center gap-1.5" style={{ width: `${100 / STEPS.length}%` }}>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                  done
                    ? "bg-brand-400 text-ink-950"
                    : active
                    ? "border-2 border-brand-400 text-brand-400"
                    : "border border-white/15 text-white/30"
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : stepNum}
              </span>
              <span className={`text-[10px] ${active ? "text-white" : "text-white/30"}`}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
