import { Request, Response, NextFunction } from "express";
import { scheduleInterviewSchema, updateInterviewSchema } from "../validators/interview.validator";
import * as interviewsService from "../services/interviews.service";

export async function createInterview(req: Request, res: Response, next: NextFunction) {
  try {
    const input = scheduleInterviewSchema.parse(req.body);
    const interview = await interviewsService.scheduleInterview(req.params.id, input);
    res.status(201).json({ data: interview });
  } catch (err) {
    next(err);
  }
}

export async function patchInterview(req: Request, res: Response, next: NextFunction) {
  try {
    const input = updateInterviewSchema.parse(req.body);
    const interview = await interviewsService.updateInterview(req.params.interviewId, input);
    res.json({ data: interview });
  } catch (err) {
    next(err);
  }
}

export async function getInterviews(_req: Request, res: Response, next: NextFunction) {
  try {
    const interviews = await interviewsService.listInterviews();
    res.json({ data: interviews });
  } catch (err) {
    next(err);
  }
}
