import crypto from "crypto";
import path from "path";
import { AppError } from "./AppError";
import { env } from "../config/env";

const PDF_MAGIC_BYTES = Buffer.from("%PDF-");

interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

/**
 * Validates a candidate CV upload: extension, declared MIME type, actual
 * file signature (magic bytes), and size — defense in depth against a
 * renamed/spoofed file type.
 */
export function validateCvFile(file: UploadedFile): void {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext !== ".pdf") {
    throw new AppError(400, "CV must be a PDF file (.pdf)");
  }

  if (file.mimetype !== "application/pdf") {
    throw new AppError(400, "CV must be uploaded as a PDF file");
  }

  if (!file.buffer.subarray(0, 5).equals(PDF_MAGIC_BYTES)) {
    throw new AppError(400, "The uploaded file is not a valid PDF");
  }

  const maxBytes = env.MAX_CV_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new AppError(400, `CV file must be smaller than ${env.MAX_CV_SIZE_MB}MB`);
  }
}

export function validateCertificateFile(file: UploadedFile): void {
  const allowedExt = [".pdf", ".jpg", ".jpeg", ".png"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExt.includes(ext)) {
    throw new AppError(400, "Certificates must be PDF, JPG, or PNG files");
  }

  const allowedMime = ["application/pdf", "image/jpeg", "image/png"];
  if (!allowedMime.includes(file.mimetype)) {
    throw new AppError(400, "Invalid certificate file type");
  }

  const maxBytes = env.MAX_CERT_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new AppError(400, `Certificate files must be smaller than ${env.MAX_CERT_SIZE_MB}MB`);
  }
}

/** Generates a random, collision-resistant filename that preserves the extension. */
export function generateSecureFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const randomId = crypto.randomBytes(16).toString("hex");
  return `${Date.now()}-${randomId}${ext}`;
}
