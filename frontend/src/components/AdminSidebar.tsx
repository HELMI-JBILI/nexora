import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  CalendarCheck,
  Sparkles,
  Award,
  Mail,
  Settings,
  LogOut,
} from "lucide-react";
import { useAdminAuth } from "../hooks/useAdminAuth";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/applications", label: "Applications", icon: FileText },
  { to: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { to: "/admin/interviews", label: "Interviews", icon: CalendarCheck },
  { to: "/admin/skills", label: "Skills", icon: Sparkles },
  { to: "/admin/certificates", label: "Certificates", icon: Award },
  { to: "/admin/email-logs", label: "Email Logs", icon: Mail },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const { logout, user } = useAdminAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-white/5 bg-ink-900/40">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-white/5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-accent-500 font-display font-bold text-ink-950">
          N
        </span>
        <span className="font-display font-semibold text-white">Nivzora</span>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive ? "bg-brand-500/15 text-brand-300" : "text-white/50 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/5">
        <div className="px-3 py-2 mb-1">
          <p className="text-xs text-white/70 truncate">{user?.email}</p>
          <p className="text-[10px] text-white/30">{user?.role}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/50 hover:bg-white/5 hover:text-white transition-colors focus-ring"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
