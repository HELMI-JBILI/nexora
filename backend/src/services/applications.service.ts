import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";
import { ApplicationInput } from "../validators/application.validator";
import { uploadPrivateFile, removePrivateFiles, getSignedUrl, CV_BUCKET, CERTIFICATES_BUCKET } from "./storage.service";
import { sendTrackedEmail } from "./email.service";
import {
  applicationReceivedTemplate,
  interviewInvitedTemplate,
  applicationRejectedTemplate,
  finalAcceptedTemplate,
  finalRejectedTemplate,
} from "./emailTemplates";
import { getJobById } from "./jobs.service";
import { ApplicationStatus } from "../types";

interface CvFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

interface CertFileInput {
  index: number; // index into input.certificates array
  file: CvFile;
}

/**
 * Full submission flow: create the application row (to obtain an id),
 * upload the CV and any certificate files into that application's private
 * storage folder, persist projects/certificates/skills, then send the
 * confirmation email. Runs as a best-effort sequence with cleanup on
 * failure of the initial insert.
 */
export async function submitApplication(
  input: ApplicationInput,
  cvFile: CvFile,
  certFiles: CertFileInput[]
) {
  const job = await getJobById(input.job_id);

  // 1. Generate a unique application number via the DB sequence
  const { data: numberData, error: numberError } = await supabaseAdmin.rpc("generate_application_number");
  if (numberError || !numberData) {
    throw new AppError(500, "Failed to generate application number");
  }
  const applicationNumber: string = numberData;

  // 2. Insert the application row first (without cv_path) to get an id for the storage folder
  const { data: appRow, error: insertError } = await supabaseAdmin
    .from("applications")
    .insert({
      application_number: applicationNumber,
      first_name: input.first_name,
      last_name: input.last_name,
      email: input.email,
      phone: input.phone,
      date_of_birth: input.date_of_birth || null,
      country: input.country,
      city: input.city,
      current_location: input.current_location || null,
      address: input.address || null,
      job_id: input.job_id,
      current_status: input.current_status,
      current_position: input.current_position || null,
      years_experience: input.years_experience ?? null,
      education: input.education || null,
      university: input.university || null,
      degree: input.degree || null,
      graduation_year: input.graduation_year ?? null,
      linkedin_url: input.linkedin_url || null,
      github_url: input.github_url || null,
      facebook_url: input.facebook_url || null,
      portfolio_url: input.portfolio_url || null,
      cv_path: "PENDING", // placeholder, updated after upload
      status: "PENDING_REVIEW",
      consent_given: input.consent_given,
    })
    .select("*")
    .single();

  if (insertError || !appRow) {
    throw new AppError(500, "Failed to save application. Please try again.");
  }

  // Track every object we upload to Storage so that if any later step
  // fails, we can delete them along with the application row — never
  // leaving orphaned files behind in a private bucket.
  const uploadedCvPaths: string[] = [];
  const uploadedCertPaths: string[] = [];

  try {
    // 3. Upload CV to private bucket
    const cvPath = await uploadPrivateFile({
      bucket: CV_BUCKET,
      applicationId: appRow.id,
      originalName: cvFile.originalname,
      buffer: cvFile.buffer,
      contentType: cvFile.mimetype,
    });
    uploadedCvPaths.push(cvPath);

    await supabaseAdmin
      .from("applications")
      .update({ cv_path: cvPath, cv_original_name: cvFile.originalname })
      .eq("id", appRow.id);

    // 4. Upload certificate files (if any) and attach paths by index
    const certFilePaths = new Map<number, string>();
    for (const cf of certFiles) {
      const certPath = await uploadPrivateFile({
        bucket: CERTIFICATES_BUCKET,
        applicationId: appRow.id,
        originalName: cf.file.originalname,
        buffer: cf.file.buffer,
        contentType: cf.file.mimetype,
      });
      uploadedCertPaths.push(certPath);
      certFilePaths.set(cf.index, certPath);
    }

    // 5. Insert projects
    if (input.projects.length > 0) {
      const { error: projError } = await supabaseAdmin.from("projects").insert(
        input.projects.map((p) => ({
          application_id: appRow.id,
          name: p.name,
          role: p.role || null,
          description: p.description || null,
          methodology: p.methodology || null,
          duration: p.duration || null,
          team_size: p.team_size ?? null,
          project_url: p.project_url || null,
        }))
      );
      if (projError) throw new AppError(500, "Failed to save project experience");
    }

    // 6. Insert certificates
    if (input.certificates.length > 0) {
      const { error: certError } = await supabaseAdmin.from("certificates").insert(
        input.certificates.map((c, idx) => ({
          application_id: appRow.id,
          name: c.name,
          organization: c.organization || null,
          date: c.date || null,
          url: c.url || null,
          file_path: certFilePaths.get(idx) || null,
        }))
      );
      if (certError) throw new AppError(500, "Failed to save certificates");
    }

    // 7. Insert skill associations
    if (input.skill_ids.length > 0) {
      const { error: skillError } = await supabaseAdmin.from("application_skills").insert(
        input.skill_ids.map((skillId) => ({
          application_id: appRow.id,
          skill_id: skillId,
        }))
      );
      if (skillError) throw new AppError(500, "Failed to save skills");
    }

    // 8. Send confirmation email (best-effort, logged, never throws)
    const { subject, html } = applicationReceivedTemplate({
      candidateName: `${input.first_name} ${input.last_name}`,
      positionTitle: job.title,
      applicationNumber,
      submissionDate: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    });
    await sendTrackedEmail({ applicationId: appRow.id, type: "APPLICATION_RECEIVED", to: input.email, subject, html });

    return { applicationNumber, applicationId: appRow.id };
  } catch (err) {
    // Roll back everything if any downstream step fails: delete any files
    // already uploaded to Storage, then the application row itself — so we
    // never leave orphaned storage objects or a broken/partial application
    // record behind.
    if (uploadedCvPaths.length > 0) {
      await removePrivateFiles(CV_BUCKET, uploadedCvPaths);
    }
    if (uploadedCertPaths.length > 0) {
      await removePrivateFiles(CERTIFICATES_BUCKET, uploadedCertPaths);
    }
    await supabaseAdmin.from("applications").delete().eq("id", appRow.id);
    throw err;
  }
}

// ---------------------------------------------------------------------
// Admin: list & filter applications
// ---------------------------------------------------------------------
interface ListParams {
  search?: string;
  job_id?: string;
  status?: ApplicationStatus;
  current_status?: string;
  sort: "newest" | "oldest";
  page: number;
  page_size: number;
}

export async function listApplicationsForAdmin(params: ListParams) {
  let query = supabaseAdmin
    .from("applications")
    .select("*, jobs(title, slug)", { count: "exact" });

  if (params.search) {
    const term = params.search.trim();
    query = query.or(
      `first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%,application_number.ilike.%${term}%`
    );
  }
  if (params.job_id) query = query.eq("job_id", params.job_id);
  if (params.status) query = query.eq("status", params.status);
  if (params.current_status) query = query.eq("current_status", params.current_status);

  query = query.order("created_at", { ascending: params.sort === "oldest" });

  const from = (params.page - 1) * params.page_size;
  const to = from + params.page_size - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw new AppError(500, "Failed to load applications");

  return { applications: data, total: count ?? 0, page: params.page, pageSize: params.page_size };
}

export async function getApplicationDetail(applicationId: string) {
  const { data: application, error } = await supabaseAdmin
    .from("applications")
    .select("*, jobs(title, slug)")
    .eq("id", applicationId)
    .single();

  if (error || !application) throw new AppError(404, "Application not found");

  const [{ data: projects }, { data: certificates }, { data: skillLinks }, { data: interviews }] = await Promise.all([
    supabaseAdmin.from("projects").select("*").eq("application_id", applicationId),
    supabaseAdmin.from("certificates").select("*").eq("application_id", applicationId),
    supabaseAdmin.from("application_skills").select("skills(id, name, category)").eq("application_id", applicationId),
    supabaseAdmin.from("interviews").select("*").eq("application_id", applicationId).order("created_at", { ascending: false }),
  ]);

  const cvUrl = await getSignedUrl(CV_BUCKET, application.cv_path, 600);

  const certificatesWithUrls = await Promise.all(
    (certificates ?? []).map(async (c) => ({
      ...c,
      file_url: c.file_path ? await getSignedUrl(CERTIFICATES_BUCKET, c.file_path, 600) : null,
    }))
  );

  return {
    ...application,
    cv_url: cvUrl,
    projects: projects ?? [],
    certificates: certificatesWithUrls,
    skills: (skillLinks ?? []).map((s: any) => s.skills).filter(Boolean),
    interviews: interviews ?? [],
  };
}

// ---------------------------------------------------------------------
// Admin: status transitions (each triggers the appropriate email)
// ---------------------------------------------------------------------
export async function updateApplicationStatus(applicationId: string, newStatus: ApplicationStatus) {
  const { data: application, error } = await supabaseAdmin
    .from("applications")
    .select("*, jobs(title)")
    .eq("id", applicationId)
    .single();

  if (error || !application) throw new AppError(404, "Application not found");

  const { error: updateError } = await supabaseAdmin
    .from("applications")
    .update({ status: newStatus })
    .eq("id", applicationId);

  if (updateError) throw new AppError(500, "Failed to update application status");

  const candidateName = `${application.first_name} ${application.last_name}`;
  const positionTitle = (application.jobs as any)?.title ?? "the position";
  const base = { candidateName, positionTitle, applicationNumber: application.application_number };

  const emailByStatus: Partial<Record<ApplicationStatus, () => { subject: string; html: string }>> = {
    INTERVIEW_INVITED: () => interviewInvitedTemplate(base),
    REJECTED: () => applicationRejectedTemplate(base),
    FINAL_ACCEPTED: () => finalAcceptedTemplate(base),
    FINAL_REJECTED: () => finalRejectedTemplate(base),
  };

  const emailTypeByStatus: Partial<Record<ApplicationStatus, "INTERVIEW_INVITED" | "APPLICATION_REJECTED" | "FINAL_ACCEPTED" | "FINAL_REJECTED">> = {
    INTERVIEW_INVITED: "INTERVIEW_INVITED",
    REJECTED: "APPLICATION_REJECTED",
    FINAL_ACCEPTED: "FINAL_ACCEPTED",
    FINAL_REJECTED: "FINAL_REJECTED",
  };

  const buildEmail = emailByStatus[newStatus];
  if (buildEmail) {
    const { subject, html } = buildEmail();
    await sendTrackedEmail({
      applicationId,
      type: emailTypeByStatus[newStatus]!,
      to: application.email,
      subject,
      html,
    });
  }

  return { ...application, status: newStatus };
}

// ---------------------------------------------------------------------
// Admin: dashboard aggregate stats
// ---------------------------------------------------------------------
export async function getDashboardStats() {
  const { data: applications, error } = await supabaseAdmin
    .from("applications")
    .select("status, job_id, created_at, jobs(title)");

  if (error) throw new AppError(500, "Failed to load dashboard statistics");

  const rows = applications ?? [];
  const countByStatus = (status: ApplicationStatus) => rows.filter((r) => r.status === status).length;

  const byPosition: Record<string, number> = {};
  for (const row of rows) {
    const title = (row.jobs as any)?.title ?? "Unknown";
    byPosition[title] = (byPosition[title] ?? 0) + 1;
  }

  const byStatus: Record<string, number> = {};
  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
  }

  // Applications over time (last 30 days, grouped by date)
  const byDate: Record<string, number> = {};
  for (const row of rows) {
    const date = new Date(row.created_at).toISOString().slice(0, 10);
    byDate[date] = (byDate[date] ?? 0) + 1;
  }

  return {
    totals: {
      total: rows.length,
      pendingReview: countByStatus("PENDING_REVIEW"),
      shortlisted: countByStatus("SHORTLISTED"),
      rejected: countByStatus("REJECTED") + countByStatus("FINAL_REJECTED"),
      interviewInvited: countByStatus("INTERVIEW_INVITED"),
      interviewsCompleted: countByStatus("INTERVIEW_COMPLETED"),
      finalAccepted: countByStatus("FINAL_ACCEPTED"),
    },
    byPosition,
    byStatus,
    byDate,
  };
}
