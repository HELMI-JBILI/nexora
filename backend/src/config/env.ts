import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("4000"),

  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().email(),
  EMAIL_REPLY_TO: z.string().email().optional(),

  JWT_SECRET: z.string().min(16),

  FRONTEND_URL: z.string().url(),
  BACKEND_URL: z.string().url().optional(),

  CV_BUCKET: z.string().default("cvs"),
  CERTIFICATES_BUCKET: z.string().default("certificates"),
  MAX_CV_SIZE_MB: z.string().default("5"),
  MAX_CERT_SIZE_MB: z.string().default("5"),

  RATE_LIMIT_WINDOW_MINUTES: z.string().default("15"),
  RATE_LIMIT_MAX_REQUESTS: z.string().default("100"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables. Check your .env file against .env.example");
}

export const env = {
  ...parsed.data,
  PORT: Number(parsed.data.PORT),
  MAX_CV_SIZE_MB: Number(parsed.data.MAX_CV_SIZE_MB),
  MAX_CERT_SIZE_MB: Number(parsed.data.MAX_CERT_SIZE_MB),
  RATE_LIMIT_WINDOW_MINUTES: Number(parsed.data.RATE_LIMIT_WINDOW_MINUTES),
  RATE_LIMIT_MAX_REQUESTS: Number(parsed.data.RATE_LIMIT_MAX_REQUESTS),
  isProduction: parsed.data.NODE_ENV === "production",
};
