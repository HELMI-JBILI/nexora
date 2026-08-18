import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "../../layouts/AdminLayout";
import { fetchSkills } from "../../services/publicApi";

export function AdminSkillsPage() {
  const { data: skills = [], isLoading } = useQuery({ queryKey: ["skills"], queryFn: fetchSkills });

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
    const category = skill.category ?? "Other";
    acc[category] = acc[category] ? [...acc[category], skill] : [skill];
    return acc;
  }, {});

  return (
    <AdminLayout title="Skills">
      <p className="text-sm text-white/40 mb-6">
        Master skills list used by the candidate application form's skills selector.
      </p>

      {isLoading && <p className="text-white/30">Loading skills...</p>}

      <div className="space-y-6">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="rounded-2xl border border-white/10 bg-ink-900/40 p-6">
            <h3 className="text-sm font-semibold text-white">{category}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {items.map((s) => (
                <span key={s.id} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
