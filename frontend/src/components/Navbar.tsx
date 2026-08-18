import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { label: "Positions", href: "/#positions" },
  { label: "Why Nivzora", href: "/#why" },
  { label: "Process", href: "/#process" },
  { label: "FAQ", href: "/#faq" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-ink-950/80 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-accent-500 font-display font-bold text-ink-950">
            N
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">NIVZORA</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-white/70">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-white transition-colors focus-ring rounded">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <NavLink
            to="/jobs"
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-ink-950 px-4 py-2 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
          >
            Apply Now <ArrowUpRight className="h-3.5 w-3.5" />
          </NavLink>
        </div>

        <button
          className="md:hidden text-white focus-ring rounded p-1"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-white/5 bg-ink-950"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="text-white/80" onClick={() => setOpen(false)}>
                  {link.label}
                </a>
              ))}
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white text-ink-950 px-4 py-2.5 text-sm font-semibold"
                onClick={() => setOpen(false)}
              >
                Apply Now <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
