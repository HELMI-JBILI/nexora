import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { supabaseAnon, supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/AppError";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Admin login: authenticates against Supabase Auth, then confirms the
 * user is registered as an admin in public.users. Returns the Supabase
 * session (access + refresh token) for the frontend to store and send
 * as a Bearer token on subsequent admin requests.
 */
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const { data, error } = await supabaseAnon.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      throw new AppError(401, "Invalid email or password");
    }

    const { data: adminRow, error: adminError } = await supabaseAdmin
      .from("users")
      .select("id, email, role, full_name")
      .eq("id", data.user.id)
      .single();

    if (adminError || !adminRow) {
      // Valid Supabase credentials, but not provisioned as an admin.
      await supabaseAnon.auth.signOut();
      throw new AppError(403, "This account does not have admin access");
    }

    res.json({
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at,
        user: adminRow,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response) {
  res.json({ data: req.user });
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (token) {
      await supabaseAnon.auth.admin?.signOut?.(token).catch(() => undefined);
    }
    res.json({ data: { success: true } });
  } catch (err) {
    next(err);
  }
}
