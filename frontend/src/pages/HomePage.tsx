import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Cpu,
  ShieldCheck,
  Users,
  FileText,
  Search,
  CalendarCheck,
  Mail,
  ChevronDown,
} from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";
import { fetchJobs } from "../services/publicApi";
import { JobCard } from "../components/JobCard";
import { JobCardSkeleton, EmptyState } from "../components/LoadingStates";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const VALUES = [
  { title: "Precision", description: "We build systems that are correct, secure, and maintainable — not just shipped." },
  { title: "Ownership", description: "Every engineer owns outcomes end-to-end, from design to production." },
  { title: "Curiosity", description: "We hire people who keep learning as the technology landscape shifts." },
  { title: "Integrity", description: "We do the right thing for our users, our team, and our partners." },
];

const PROCESS_STEPS = [
  { icon: FileText, title: "Apply", description: "Submit your application, CV, and project experience through our platform." },
  { icon: Search, title: "Review", description: "Our team reviews every application against the role's requirements." },
  { icon: CalendarCheck, title: "Interview", description: "Shortlisted candidates are invited to an online interview in English." },
  { icon: Mail, title: "Decision", description: "You'll receive our decision by email, whichever direction it goes." },
];

const FAQS = [
  {
    q: "What language is the interview conducted in?",
    a: "All interviews at Nivzora are conducted in English, regardless of the position.",
  },
  {
    q: "How long does the review process take?",
    a: "Our team reviews applications on a rolling basis. You'll hear from us by email once a decision has been made on your application.",
  },
  {
    q: "Can I apply to more than one position?",
    a: "Yes. Submit a separate application for each position you're interested in, tailored to that role.",
  },
  {
    q: "Is my information kept private?",
    a: "Yes. Your CV and personal information are stored securely and are only accessible to authorized Nivzora recruiters.",
  },
];

export function HomePage() {
  const { data: jobs, isLoading } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-20 pb-24 md:pt-32 md:pb-32">
          <motion.div initial="hidden" animate="show" variants={fadeUp} className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
              <Sparkles className="h-3.5 w-3.5 text-accent-400" /> Now hiring across engineering, security &amp; delivery
            </span>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-white leading-[1.05]">
              Build the Future <br /> with <span className="text-brand-400">Nivzora</span>
            </h1>
            <p className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed">
              Nivzora is looking for talented people who want to build, secure, and manage the
              technology of tomorrow.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#positions"
                className="inline-flex items-center gap-2 rounded-full bg-white text-ink-950 px-6 py-3.5 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
              >
                View Opportunities <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white hover:border-white/40 transition-colors focus-ring"
              >
                Apply Now
              </Link>
            </div>
          </motion.div>
        </div>
        <div className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute top-40 -left-32 h-[360px] w-[360px] rounded-full bg-accent-500/10 blur-[120px]" />
      </section>

      {/* About / Why Nivzora */}
      <section id="why" className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid md:grid-cols-3 gap-10">
            <div>
              <h2 className="font-display text-3xl font-semibold text-white">Why Nivzora</h2>
              <p className="mt-4 text-white/50 leading-relaxed">
                We're a technology company building the infrastructure, security, and products
                that other teams rely on. We invest in the people who build it.
              </p>
            </div>
            <div className="md:col-span-2 grid sm:grid-cols-2 gap-6">
              {[
                { icon: Cpu, title: "Real Engineering Problems", body: "Work on production systems with real scale and real constraints, not toy projects." },
                { icon: ShieldCheck, title: "Security-First Culture", body: "Every team, not just security, treats protecting our users' data as a first-class responsibility." },
                { icon: Users, title: "Small, Senior Teams", body: "You'll work alongside experienced engineers, managers, and security specialists who mentor as they build." },
                { icon: Sparkles, title: "Room to Grow", body: "Clear paths for technical and leadership growth, backed by regular feedback." },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-ink-900/50 p-6">
                  <item.icon className="h-5 w-5 text-brand-400" />
                  <h3 className="mt-4 font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-white/50 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section id="positions" className="border-t border-white/5 bg-ink-900/20">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-display text-3xl font-semibold text-white">Open Positions</h2>
              <p className="mt-2 text-white/50">Three roles, one mission: build what's next.</p>
            </div>
            <Link to="/jobs" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1 focus-ring rounded">
              View all positions <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)}
            {!isLoading && (jobs?.length ?? 0) === 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState title="No open positions right now" description="Check back soon — new roles are posted regularly." />
              </div>
            )}
            {jobs?.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      {/* What We Look For */}
      <section className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="font-display text-3xl font-semibold text-white">What We Look For</h2>
          <p className="mt-2 text-white/50 max-w-2xl">
            Beyond specific technical skills for each role, we look for a consistent pattern across every hire.
          </p>
          <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl border border-white/10 p-6">
                <h3 className="font-display font-semibold text-white">{v.title}</h3>
                <p className="mt-2 text-sm text-white/50 leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recruitment Process */}
      <section id="process" className="border-t border-white/5 bg-ink-900/20">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="font-display text-3xl font-semibold text-white">Recruitment Process</h2>
          <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-4 gap-8">
            {PROCESS_STEPS.map((step, i) => (
              <div key={step.title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/10 text-brand-400">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs text-white/30 font-mono">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-white/50 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-white/5">
        <div className="mx-auto max-w-4xl px-6 py-20">
          <h2 className="font-display text-3xl font-semibold text-white text-center">Frequently Asked Questions</h2>
          <div className="mt-10 divide-y divide-white/10">
            {FAQS.map((item) => (
              <FaqItem key={item.q} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/5">
        <div className="mx-auto max-w-5xl px-6 py-24 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Ready to build the future with us?
          </h2>
          <p className="mt-4 text-white/50">Explore open roles and submit your application in minutes.</p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-full bg-white text-ink-950 px-6 py-3.5 text-sm font-semibold hover:bg-white/90 transition-colors focus-ring"
            >
              Apply Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-5">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left focus-ring rounded"
        aria-expanded={open}
      >
        <span className="font-medium text-white">{question}</span>
        <ChevronDown className={`h-4 w-4 text-white/40 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="mt-3 text-sm text-white/50 leading-relaxed">{answer}</p>}
    </div>
  );
}
