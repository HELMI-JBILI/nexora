import { Request, Response, NextFunction } from "express";
import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";

export async function getEmailLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.page_size) || 25));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabaseAdmin
      .from("email_logs")
      .select("*, applications(application_number, first_name, last_name)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new AppError(500, "Failed to load email logs");

    res.json({ data, meta: { total: count ?? 0, page, pageSize } });
  } catch (err) {
    next(err);
  }
}
