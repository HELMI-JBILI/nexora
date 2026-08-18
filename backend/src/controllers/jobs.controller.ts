import { Request, Response, NextFunction } from "express";
import * as jobsService from "../services/jobs.service";

export async function getJobs(_req: Request, res: Response, next: NextFunction) {
  try {
    const jobs = await jobsService.listActiveJobs();
    res.json({ data: jobs });
  } catch (err) {
    next(err);
  }
}

export async function getJobBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobsService.getJobBySlug(req.params.slug);
    res.json({ data: job });
  } catch (err) {
    next(err);
  }
}
