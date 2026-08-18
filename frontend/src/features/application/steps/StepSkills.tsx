import { Controller, UseFormReturn } from "react-hook-form";
import { ApplicationFormSchema } from "../schema";
import { SkillsSelector } from "../../../components/SkillsSelector";
import { Skill } from "../../../types";

export function StepSkills({
  form,
  skills,
}: {
  form: UseFormReturn<ApplicationFormSchema>;
  skills: Skill[];
}) {
  const { control } = form;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Skills</h2>
        <p className="mt-1 text-sm text-white/40">Select all the skills that apply to your experience.</p>
      </div>

      <Controller
        name="skill_ids"
        control={control}
        render={({ field }) => (
          <SkillsSelector skills={skills} selected={field.value ?? []} onChange={field.onChange} />
        )}
      />
    </div>
  );
}
