import { Request, Response, NextFunction } from "express";
import { applicationSchema, statusUpdateSchema, applicationsQuerySchema } from "../validators/application.validator";
import { validateCvFile, validateCertificateFile } from "../utils/fileValidation";
import { AppError } from "../utils/AppError";
import * as applicationsService from "../services/applications.service";
import { supabaseAdmin } from "../config/supabase";

/**
 * Multipart form fields arrive as strings, so structured fields
 * (skill_ids, projects, certificates) are sent as JSON strings and
 * parsed here before Zod validation.
 */
function parseMultipartBody(body: Record<string, any>) {
  const parsed: Record<string, any> = { ...body };
  for (const field of ["skill_ids", "projects", "certificates", "certificate_file_indexes"]) {
    if (typeof parsed[field] === "string") {
      try {
        parsed[field] = JSON.parse(parsed[field]);
      } catch {
        throw new AppError(400, `Invalid format for field: ${field}`);
      }
    }
  }
  // Checkbox arrives as string "true"/"false" from FormData
  if (typeof parsed.consent_given === "string") {
    parsed.consent_given = parsed.consent_given === "true";
  }
  return parsed;
}

export async function createApplication(req: Request, res: Response, next: NextFunction) {
  try {
    const files = req.files as { [field: string]: Express.Multer.File[] } | undefined;
    const cvFile = files?.cv?.[0];
    if (!cvFile) {
      throw new AppError(400, "A CV file (PDF) is required");
    }
    validateCvFile(cvFile);

    const certificateFiles = files?.certificate_files ?? [];
    for (const f of certificateFiles) {
      validateCertificateFile(f);
    }

    const parsedBody = parseMultipartBody(req.body);
    const rawIndexes = parsedBody.certificate_file_indexes;
    delete parsedBody.certificate_file_indexes; // not part of the application schema
    const input = applicationSchema.parse(parsedBody);

    // certificate_file_indexes[i] tells us which position in input.certificates
    // the i-th uploaded certificate_files file belongs to. This is required
    // because certificates without a file are omitted from certificate_files,
    // so file array position alone cannot be trusted to match certificate
    // array position once any certificate has no file.
    let certIndexes: number[];
    if (Array.isArray(rawIndexes)) {
      certIndexes = rawIndexes.map(Number);
    } else {
      certIndexes = [];
    }

    if (certIndexes.length !== certificateFiles.length) {
      throw new AppError(
        400,
        "Certificate file index mismatch: certificate_file_indexes must have exactly one entry per uploaded certificate file"
      );
    }
    for (const idx of certIndexes) {
      if (!Number.isInteger(idx) || idx < 0 || idx >= input.certificates.length) {
        throw new AppError(400, "Certificate file index out of range");
      }
    }

    const certFileInputs = certificateFiles.map((file, position) => ({
      index: certIndexes[position],
      file,
    }));

    const result = await applicationsService.submitApplication(input, cvFile, certFileInputs);

    res.status(201).json({
      data: {
        applicationNumber: result.applicationNumber,
        applicationId: result.applicationId,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationPublic(req: Request, res: Response, next: NextFunction) {
  try {
    const { data, error } = await supabaseAdmin
      .from("applications")
      .select("application_number, status, created_at, jobs(title)")
      .eq("id", req.params.id)
      .single();

    if (error || !data) throw new AppError(404, "Application not found");

    // Public-safe subset only — no personal data exposed via this endpoint
    res.json({
      data: {
        applicationNumber: data.application_number,
        status: data.status,
        submittedAt: data.created_at,
        position: (data.jobs as any)?.title,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ------------------------- Admin -------------------------

export async function listApplications(req: Request, res: Response, next: NextFunction) {
  try {
    const query = applicationsQuerySchema.parse(req.query);
    const result = await applicationsService.listApplicationsForAdmin(query);
    res.json({ data: result.applications, meta: { total: result.total, page: result.page, pageSize: result.pageSize } });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const application = await applicationsService.getApplicationDetail(req.params.id);
    res.json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function updateApplicationStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = statusUpdateSchema.parse(req.body);
    const updated = await applicationsService.updateApplicationStatus(req.params.id, status);
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function getDashboardStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await applicationsService.getDashboardStats();
    res.json({ data: stats });
  } catch (err) {
    next(err);
  }
}
