import multer from "multer";

// Files are kept in memory (not written to local disk) and streamed
// straight to Supabase Storage after validation.
const storage = multer.memoryStorage();

export const uploadFields = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // hard ceiling; precise per-type limits enforced in validators
}).fields([
  { name: "cv", maxCount: 1 },
  { name: "certificate_files", maxCount: 10 },
]);
