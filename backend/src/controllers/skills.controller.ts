import { Request, Response, NextFunction } from "express";
import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";

export async function getSkills(_req: Request, res: Response, next: NextFunction) {
  try {
    const { data, error } = await supabaseAdmin.from("skills").select("*").order("name", { ascending: true });
    if (error) throw new AppError(500, "Failed to load skills");
    res.json({ data });
  } catch (err) {
    next(err);
  }
}
