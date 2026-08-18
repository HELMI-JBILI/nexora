export function JobCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/60 p-7 animate-pulse">
      <div className="h-11 w-11 rounded-xl bg-white/5" />
      <div className="mt-5 h-5 w-2/3 rounded bg-white/10" />
      <div className="mt-3 h-3 w-full rounded bg-white/5" />
      <div className="mt-2 h-3 w-5/6 rounded bg-white/5" />
      <div className="mt-5 flex gap-1.5">
        <div className="h-6 w-16 rounded-full bg-white/5" />
        <div className="h-6 w-20 rounded-full bg-white/5" />
        <div className="h-6 w-14 rounded-full bg-white/5" />
      </div>
      <div className="mt-6 pt-5 border-t border-white/5 h-9" />
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
      <p className="font-display text-lg font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm text-white/50">{description}</p>
    </div>
  );
}
