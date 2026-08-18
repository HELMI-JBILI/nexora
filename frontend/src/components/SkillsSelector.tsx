import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Skill } from "../types";

export function SkillsSelector({
  skills,
  selected,
  onChange,
}: {
  skills: Skill[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter((s) => s.name.toLowerCase().includes(q));
  }, [skills, query]);

  const selectedSkills = skills.filter((s) => selected.includes(s.id));

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills — e.g. Docker, React, Scrum..."
          className="w-full rounded-lg border border-white/10 bg-ink-900/60 pl-9 pr-3.5 py-2.5 text-sm text-white placeholder-white/30 focus-ring focus:border-brand-400/50"
        />
      </div>

      {selectedSkills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedSkills.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => toggle(s.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 text-brand-300 px-3 py-1 text-xs font-medium hover:bg-brand-500/25 transition-colors focus-ring"
            >
              {s.name} <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 max-h-56 overflow-y-auto rounded-lg border border-white/10 bg-ink-900/40 p-2">
        <div className="flex flex-wrap gap-2">
          {filtered.length === 0 && <p className="text-xs text-white/30 p-2">No skills match your search.</p>}
          {filtered.map((s) => {
            const isSelected = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggle(s.id)}
                aria-pressed={isSelected}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors focus-ring ${
                  isSelected
                    ? "bg-brand-400 text-ink-950 font-medium"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
