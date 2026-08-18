import { useLocation, Navigate, Link } from "react-router-dom";
import { CheckCircle2, Mail, Home } from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";

export function SuccessPage() {
  const location = useLocation();
  const applicationNumber = (location.state as { applicationNumber?: string } | null)?.applicationNumber;

  if (!applicationNumber) {
    return <Navigate to="/jobs" replace />;
  }

  return (
    <PublicLayout>
      <section className="mx-auto max-w-xl px-6 py-24 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-500/10 text-accent-400">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold text-white">
          Application Submitted Successfully
        </h1>
        <p className="mt-4 text-white/60">
          Your application has been successfully received by Nivzora.
        </p>

        <div className="mt-8 inline-block rounded-xl border border-white/10 bg-ink-900/50 px-8 py-5">
          <p className="text-xs uppercase tracking-wider text-white/40">Application Number</p>
          <p className="mt-1 font-display text-2xl font-semibold text-brand-400">{applicationNumber}</p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-white/50">
          <Mail className="h-4 w-4" /> You will receive a confirmation email shortly.
        </div>

        <Link
          to="/"
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white hover:border-white/30 transition-colors focus-ring"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </section>
    </PublicLayout>
  );
}
