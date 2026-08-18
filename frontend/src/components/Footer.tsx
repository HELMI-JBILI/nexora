import { Link } from "react-router-dom";
import { Linkedin, Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950">
      <div className="mx-auto max-w-7xl px-6 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-accent-500 font-display font-bold text-ink-950">
              N
            </span>
            <span className="font-display text-lg font-semibold">NIVZORA</span>
          </div>
          <p className="mt-4 text-sm text-white/50 max-w-sm">
            Technology. People. Future. We build, secure, and manage the systems that power what
            comes next — and we're looking for people who want to build it with us.
          </p>
          <div className="mt-5 flex gap-3">
            {[Linkedin, Github, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-colors focus-ring"
                aria-label="Social link"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white/80">Careers</h4>
          <ul className="mt-4 space-y-2 text-sm text-white/50">
            <li><Link to="/jobs" className="hover:text-white transition-colors">Open Positions</Link></li>
            <li><a href="/#process" className="hover:text-white transition-colors">Recruitment Process</a></li>
            <li><a href="/#faq" className="hover:text-white transition-colors">FAQ</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white/80">Company</h4>
          <ul className="mt-4 space-y-2 text-sm text-white/50">
            <li><a href="/#why" className="hover:text-white transition-colors">Why Nivzora</a></li>
            <li><Link to="/admin/login" className="hover:text-white transition-colors">Admin</Link></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Notice</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <p>© {new Date().getFullYear()} Nivzora. All rights reserved.</p>
          <p>Candidate information is processed solely for recruitment purposes.</p>
        </div>
      </div>
    </footer>
  );
}
