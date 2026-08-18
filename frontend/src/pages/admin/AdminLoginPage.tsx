import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Loader2, Lock } from "lucide-react";
import { adminLogin } from "../../services/adminApi";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { extractErrorMessage } from "../../lib/api";
import { TextInput, FieldWrapper } from "../../components/FormFields";

export function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await adminLogin(email, password);
      login(result.accessToken, result.user);
      const from = (location.state as { from?: Location })?.from?.pathname ?? "/admin/dashboard";
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 bg-grid-glow px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent-500 font-display font-bold text-ink-950 text-lg">
            N
          </span>
          <h1 className="mt-4 font-display text-xl font-semibold text-white">Nivzora Admin</h1>
          <p className="mt-1 text-sm text-white/40">Sign in to manage applications</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-ink-900/50 p-6 space-y-5">
          <FieldWrapper label="Email" htmlFor="admin-email">
            <TextInput
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </FieldWrapper>
          <FieldWrapper label="Password" htmlFor="admin-password">
            <TextInput
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </FieldWrapper>

          {error && (
            <p className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-ink-950 px-5 py-2.5 text-sm font-semibold hover:bg-white/90 disabled:opacity-60 transition-colors focus-ring"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
