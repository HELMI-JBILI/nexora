import { Link } from "react-router-dom";
import { PublicLayout } from "../layouts/PublicLayout";

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-6 py-32 text-center">
        <p className="font-display text-6xl font-semibold text-white/10">404</p>
        <h1 className="mt-4 font-display text-2xl font-semibold text-white">Page not found</h1>
        <p className="mt-2 text-white/50">The page you're looking for doesn't exist.</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white text-ink-950 px-6 py-3 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
        >
          Back to Home
        </Link>
      </div>
    </PublicLayout>
  );
}
