import { z } from "zod";

export const scheduleInterviewSchema = z.object({
  scheduled_at: z.string().trim().datetime({ message: "Provide a valid ISO date-time" }).optional(),
  meeting_url: z.string().trim().url("Must be a valid URL").optional().or(z.literal("").transform(() => undefined)),
  notes: z.string().trim().max(2000).optional(),
});

export const updateInterviewSchema = z.object({
  scheduled_at: z.string().trim().datetime().optional(),
  meeting_url: z.string().trim().url().optional().or(z.literal("").transform(() => undefined)),
  notes: z.string().trim().max(2000).optional(),
  status: z.enum(["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
});
