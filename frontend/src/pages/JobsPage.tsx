import { useQuery } from "@tanstack/react-query";
import { PublicLayout } from "../layouts/PublicLayout";
import { fetchJobs } from "../services/publicApi";
import { JobCard } from "../components/JobCard";
import { JobCardSkeleton, EmptyState } from "../components/LoadingStates";

export function JobsPage() {
  const { data: jobs, isLoading, isError } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs });

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 py-20">
        <h1 className="font-display text-4xl font-semibold text-white">Open Positions</h1>
        <p className="mt-3 text-white/50 max-w-xl">
          Explore current openings at Nivzora and find the role where you'll do your best work.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading && Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)}
          {isError && (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState title="Couldn't load positions" description="Please refresh the page or try again shortly." />
            </div>
          )}
          {!isLoading && (jobs?.length ?? 0) === 0 && (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState title="No open positions right now" description="Check back soon — new roles are posted regularly." />
            </div>
          )}
          {jobs?.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
