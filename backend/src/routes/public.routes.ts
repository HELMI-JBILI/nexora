import { Router } from "express";
import * as jobsController from "../controllers/jobs.controller";
import * as applicationsController from "../controllers/applications.controller";
import * as skillsController from "../controllers/skills.controller";
import { uploadFields } from "../middleware/upload";
import { applicationSubmitLimiter } from "../middleware/rateLimit";

const router = Router();

router.get("/jobs", jobsController.getJobs);
router.get("/jobs/:slug", jobsController.getJobBySlug);

router.get("/skills", skillsController.getSkills);

router.post("/applications", applicationSubmitLimiter, uploadFields, applicationsController.createApplication);
router.get("/applications/:id", applicationsController.getApplicationPublic);

export default router;
