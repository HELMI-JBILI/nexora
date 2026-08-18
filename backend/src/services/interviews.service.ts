import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";
import { sendTrackedEmail } from "./email.service";
import { interviewScheduledTemplate } from "./emailTemplates";

export async function scheduleInterview(
  applicationId: string,
  input: { scheduled_at?: string; meeting_url?: string; notes?: string }
) {
  const { data: application, error: appError } = await supabaseAdmin
    .from("applications")
    .select("*, jobs(title)")
    .eq("id", applicationId)
    .single();

  if (appError || !application) throw new AppError(404, "Application not found");

  const { data: interview, error } = await supabaseAdmin
    .from("interviews")
    .insert({
      application_id: applicationId,
      scheduled_at: input.scheduled_at ?? null,
      meeting_url: input.meeting_url ?? null,
      notes: input.notes ?? null,
      status: "SCHEDULED",
    })
    .select("*")
    .single();

  if (error || !interview) throw new AppError(500, "Failed to schedule interview");

  if (input.scheduled_at) {
    const { subject, html } = interviewScheduledTemplate({
      candidateName: `${application.first_name} ${application.last_name}`,
      positionTitle: (application.jobs as any)?.title ?? "the position",
      applicationNumber: application.application_number,
      scheduledAt: new Date(input.scheduled_at).toLocaleString("en-US", {
        dateStyle: "full",
        timeStyle: "short",
      }),
      meetingUrl: input.meeting_url,
    });
    await sendTrackedEmail({
      applicationId,
      type: "INTERVIEW_SCHEDULED",
      to: application.email,
      subject,
      html,
    });
  }

  return interview;
}

export async function updateInterview(
  interviewId: string,
  input: { scheduled_at?: string; meeting_url?: string; notes?: string; status?: string }
) {
  const updates: Record<string, unknown> = {};
  if (input.scheduled_at !== undefined) updates.scheduled_at = input.scheduled_at;
  if (input.meeting_url !== undefined) updates.meeting_url = input.meeting_url;
  if (input.notes !== undefined) updates.notes = input.notes;
  if (input.status !== undefined) updates.status = input.status;

  const { data, error } = await supabaseAdmin
    .from("interviews")
    .update(updates)
    .eq("id", interviewId)
    .select("*")
    .single();

  if (error || !data) throw new AppError(404, "Interview not found");
  return data;
}

export async function listInterviews() {
  const { data, error } = await supabaseAdmin
    .from("interviews")
    .select("*, applications(id, first_name, last_name, email, application_number, jobs(title))")
    .order("scheduled_at", { ascending: true, nullsFirst: false });

  if (error) throw new AppError(500, "Failed to load interviews");
  return data;
}
