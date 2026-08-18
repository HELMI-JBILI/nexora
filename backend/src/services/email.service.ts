import { Resend } from "resend";
import { env } from "../config/env";
import { supabaseAdmin } from "../config/supabase";
import { EmailType } from "../types";

const resend = new Resend(env.RESEND_API_KEY);

interface SendEmailParams {
  applicationId: string | null;
  type: EmailType;
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends an email via Resend and records the attempt in email_logs
 * regardless of success or failure, for auditability.
 * Failure to send never throws — email delivery issues must not
 * block the underlying business operation (e.g. status change).
 */
export async function sendTrackedEmail(params: SendEmailParams): Promise<void> {
  const { applicationId, type, to, subject, html } = params;

  try {
    const result = await resend.emails.send({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
      ...(env.EMAIL_REPLY_TO ? { replyTo: env.EMAIL_REPLY_TO } : {}),
    });

    if (result.error) {
      await logEmail({ applicationId, type, to, status: "FAILED", error: result.error.message });
      console.error(`Email send failed [${type}] to ${to}:`, result.error.message);
      return;
    }

    await logEmail({
      applicationId,
      type,
      to,
      status: "SENT",
      providerMessageId: result.data?.id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    await logEmail({ applicationId, type, to, status: "FAILED", error: message });
    console.error(`Email send threw [${type}] to ${to}:`, message);
  }
}

async function logEmail(params: {
  applicationId: string | null;
  type: EmailType;
  to: string;
  status: "SENT" | "FAILED";
  providerMessageId?: string;
  error?: string;
}) {
  const { applicationId, type, to, status, providerMessageId, error } = params;
  await supabaseAdmin.from("email_logs").insert({
    application_id: applicationId,
    type,
    recipient: to,
    status,
    provider_message_id: providerMessageId ?? null,
    sent_at: status === "SENT" ? new Date().toISOString() : null,
    error_message: error ?? null,
  });
}
