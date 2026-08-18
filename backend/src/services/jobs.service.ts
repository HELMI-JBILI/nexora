import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";

export async function listActiveJobs() {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("*")
    .eq("active", true)
    .order("display_order", { ascending: true });

  if (error) throw new AppError(500, "Failed to load open positions");
  return data;
}

export async function getJobBySlug(slug: string) {
  const { data, error } = await supabaseAdmin.from("jobs").select("*").eq("slug", slug).eq("active", true).single();

  if (error || !data) throw new AppError(404, "Position not found or no longer open");
  return data;
}

export async function listAllJobsForAdmin() {
  const { data, error } = await supabaseAdmin.from("jobs").select("*").order("display_order", { ascending: true });
  if (error) throw new AppError(500, "Failed to load jobs");
  return data;
}

export async function getJobById(jobId: string) {
  const { data, error } = await supabaseAdmin.from("jobs").select("*").eq("id", jobId).single();
  if (error || !data) throw new AppError(404, "Job not found");
  return data;
}
