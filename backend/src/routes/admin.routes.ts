import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import * as applicationsController from "../controllers/applications.controller";
import * as interviewsController from "../controllers/interviews.controller";
import * as emailLogsController from "../controllers/emailLogs.controller";
import * as jobsController from "../controllers/jobs.controller";
import { requireAdmin } from "../middleware/auth";
import { loginLimiter } from "../middleware/rateLimit";

const router = Router();

// --- Auth (unprotected) ---
router.post("/login", loginLimiter, authController.login);

// Everything below requires a valid admin session
router.use(requireAdmin);

router.get("/me", authController.me);
router.post("/logout", authController.logout);

router.get("/dashboard", applicationsController.getDashboardStats);

router.get("/applications", applicationsController.listApplications);
router.get("/applications/:id", applicationsController.getApplicationDetail);
router.patch("/applications/:id/status", applicationsController.updateApplicationStatus);

router.post("/applications/:id/interview", interviewsController.createInterview);
router.get("/interviews", interviewsController.getInterviews);
router.patch("/interviews/:interviewId", interviewsController.patchInterview);

router.get("/email-logs", emailLogsController.getEmailLogs);

router.get("/jobs", jobsController.getJobs); // admin sees the same active jobs list for now

export default router;
