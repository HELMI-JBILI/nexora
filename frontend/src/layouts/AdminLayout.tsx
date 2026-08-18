import { ReactNode } from "react";
import { AdminSidebar } from "../components/AdminSidebar";

export function AdminLayout({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="min-h-screen flex bg-ink-950">
      <AdminSidebar />
      <div className="flex-1 min-w-0">
        <header className="h-16 border-b border-white/5 flex items-center px-6 md:px-8">
          <h1 className="font-display text-lg font-semibold text-white">{title}</h1>
        </header>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
