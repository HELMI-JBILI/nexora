import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { Users, Clock, Star, XCircle, CalendarCheck, CheckCircle2, Award } from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchDashboardStats } from "../../services/adminApi";

const COLORS = ["#5B8CFF", "#2FD4B8", "#F5A524", "#F87171", "#A78BFA", "#38BDF8", "#FB923C"];

const STAT_CARDS = [
  { key: "total", label: "Total Applications", icon: Users },
  { key: "pendingReview", label: "Pending Review", icon: Clock },
  { key: "shortlisted", label: "Shortlisted", icon: Star },
  { key: "rejected", label: "Rejected", icon: XCircle },
  { key: "interviewInvited", label: "Interview Invited", icon: CalendarCheck },
  { key: "interviewsCompleted", label: "Interviews Completed", icon: CheckCircle2 },
  { key: "finalAccepted", label: "Final Accepted", icon: Award },
] as const;

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboardStats });

  const byPositionData = stats
    ? Object.entries(stats.byPosition).map(([name, value]) => ({ name, value }))
    : [];
  const byStatusData = stats
    ? Object.entries(stats.byStatus).map(([name, value]) => ({ name, value }))
    : [];
  const byDateData = stats
    ? Object.entries(stats.byDate)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, value]) => ({ date: date.slice(5), value }))
    : [];

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="rounded-2xl border border-white/10 bg-ink-900/40 p-5">
            <card.icon className="h-4 w-4 text-brand-400" />
            <p className="mt-3 text-2xl font-display font-semibold text-white">
              {isLoading ? "—" : stats?.totals[card.key] ?? 0}
            </p>
            <p className="mt-1 text-xs text-white/40">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
          <h2 className="text-sm font-semibold text-white">Applications by Position</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPositionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#111A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="value" fill="#5B8CFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
          <h2 className="text-sm font-semibold text-white">Applications by Status</h2>
          <div className="mt-4 h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {byStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#111A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {byStatusData.map((entry, i) => (
              <span key={entry.name} className="flex items-center gap-1.5 text-[11px] text-white/50">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {entry.name.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-900/40 p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-white">Applications Over Time</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={byDateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#111A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="value" stroke="#2FD4B8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
