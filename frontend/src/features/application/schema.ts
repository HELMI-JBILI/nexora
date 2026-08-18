import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .optional()
  .or(z.literal(""));

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required"),
  role: z.string().trim().optional(),
  description: z.string().trim().max(2000).optional(),
  methodology: z.string().trim().optional(),
  duration: z.string().trim().optional(),
  team_size: z.coerce.number().int().positive().optional().or(z.literal(undefined)),
  project_url: optionalUrl,
});

export const certificateSchema = z.object({
  name: z.string().trim().min(2, "Certificate name is required"),
  organization: z.string().trim().optional(),
  date: z.string().trim().optional(),
  url: optionalUrl,
  file: z.any().optional(),
});

export const applicationFormSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required"),
  last_name: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(6, "Enter a valid phone number"),
  date_of_birth: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required"),
  city: z.string().trim().min(1, "City is required"),
  current_location: z.string().trim().optional(),
  address: z.string().trim().optional(),

  job_id: z.string().uuid("Select a position"),
  current_status: z.enum(["STUDENT", "GRADUATE", "EMPLOYED"], {
    errorMap: () => ({ message: "Select your current status" }),
  }),
  current_position: z.string().trim().optional(),
  years_experience: z.coerce.number().min(0).max(60).optional().or(z.literal(undefined)),
  education: z.string().trim().optional(),
  university: z.string().trim().optional(),
  degree: z.string().trim().optional(),
  graduation_year: z.coerce.number().int().min(1950).max(2100).optional().or(z.literal(undefined)),

  linkedin_url: optionalUrl,
  github_url: optionalUrl,
  facebook_url: optionalUrl,
  portfolio_url: optionalUrl,

  skill_ids: z.array(z.string()).default([]),
  projects: z.array(projectSchema).default([]),
  certificates: z.array(certificateSchema).default([]),
  cv: z.any().refine((f) => f instanceof File, "Please upload your CV (PDF)"),

  consent_given: z.literal(true, {
    errorMap: () => ({ message: "You must confirm and agree before submitting" }),
  }),
});

export type ApplicationFormSchema = z.infer<typeof applicationFormSchema>;

// Fields validated at each step — used with react-hook-form's trigger()
export const STEP_FIELDS: Record<number, (keyof ApplicationFormSchema)[]> = {
  1: ["first_name", "last_name", "email", "phone", "country", "city"],
  2: ["job_id", "current_status"],
  3: [],
  4: [],
  5: [],
  6: ["cv"],
  7: ["consent_given"],
};

export const STEPS = [
  "Personal",
  "Professional",
  "Skills",
  "Projects",
  "Certificates",
  "CV",
  "Review",
];
