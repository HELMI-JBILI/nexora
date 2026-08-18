import { Request, Response, NextFunction } from "express";
import { supabaseAnon, supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";

/**
 * Verifies the Supabase access token sent as `Authorization: Bearer <token>`,
 * then confirms the user exists in public.users with role ADMIN/SUPER_ADMIN.
 * Attaches req.user on success.
 */
export async function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "Missing or invalid Authorization header");
    }
    const token = header.slice("Bearer ".length);

    const { data: authData, error: authError } = await supabaseAnon.auth.getUser(token);
    if (authError || !authData.user) {
      throw new AppError(401, "Invalid or expired session");
    }

    const { data: adminRow, error: dbError } = await supabaseAdmin
      .from("users")
      .select("id, email, role")
      .eq("id", authData.user.id)
      .single();

    if (dbError || !adminRow) {
      throw new AppError(403, "This account is not authorized for admin access");
    }

    req.user = {
      id: adminRow.id,
      email: adminRow.email,
      role: adminRow.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireSuperAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== "SUPER_ADMIN") {
    return next(new AppError(403, "Super admin privileges required"));
  }
  next();
}
