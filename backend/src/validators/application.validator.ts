import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required"),
  role: z.string().trim().optional(),
  description: z.string().trim().max(2000).optional(),
  methodology: z.string().trim().optional(),
  duration: z.string().trim().optional(),
  team_size: z.coerce.number().int().positive().optional(),
  project_url: optionalUrl,
});

export const certificateSchema = z.object({
  name: z.string().trim().min(2, "Certificate name is required"),
  organization: z.string().trim().optional(),
  date: z.string().trim().optional(), // ISO date string
  url: optionalUrl,
});

export const applicationSchema = z.object({
  // Step 1 — Personal
  first_name: z.string().trim().min(1, "First name is required").max(100),
  last_name: z.string().trim().min(1, "Last name is required").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number")
    .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
  date_of_birth: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required"),
  city: z.string().trim().min(1, "City is required"),
  current_location: z.string().trim().optional(),
  address: z.string().trim().optional(),

  // Step 2 — Professional
  job_id: z.string().uuid("Select a valid position"),
  current_status: z.enum(["STUDENT", "GRADUATE", "EMPLOYED"]),
  current_position: z.string().trim().optional(),
  years_experience: z.coerce.number().min(0).max(60).optional(),
  education: z.string().trim().optional(),
  university: z.string().trim().optional(),
  degree: z.string().trim().optional(),
  graduation_year: z.coerce.number().int().min(1950).max(2100).optional(),

  // Links (all optional)
  linkedin_url: optionalUrl,
  github_url: optionalUrl,
  facebook_url: optionalUrl,
  portfolio_url: optionalUrl,

  // Skills
  skill_ids: z.array(z.string().uuid()).default([]),

  // Nested collections (sent as JSON strings in multipart form, parsed before validation)
  projects: z.array(projectSchema).default([]),
  certificates: z.array(certificateSchema).default([]),

  // Consent
  consent_given: z.literal(true, {
    errorMap: () => ({ message: "You must confirm and agree before submitting" }),
  }),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const statusUpdateSchema = z.object({
  status: z.enum([
    "PENDING_REVIEW",
    "SHORTLISTED",
    "REJECTED",
    "INTERVIEW_INVITED",
    "INTERVIEW_COMPLETED",
    "FINAL_ACCEPTED",
    "FINAL_REJECTED",
  ]),
});

export const applicationsQuerySchema = z.object({
  search: z.string().trim().optional(),
  job_id: z.string().uuid().optional(),
  status: statusUpdateSchema.shape.status.optional(),
  current_status: z.enum(["STUDENT", "GRADUATE", "EMPLOYED"]).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});
