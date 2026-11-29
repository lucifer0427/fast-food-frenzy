import { Award, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export function MilestoneTracker() {
  const { snapshot } = useGameStore();
  const [collapsed, setCollapsed] = useState(false);

  const nextQuest = snapshot.milestones.find((m) => !m.completed);
  if (!nextQuest) return null;

  let currentVal = 0;
  if (nextQuest.targetType === 'served') currentVal = snapshot.totalServed;
  if (nextQuest.targetType === 'staff') currentVal = snapshot.staff.length;
  if (nextQuest.targetType === 'equipment') currentVal = snapshot.equipment.length;
  if (nextQuest.targetType === 'stars') currentVal = snapshot.stars;

  const pct = Math.min(100, Math.round((currentVal / nextQuest.targetValue) * 100));

  return (
    <aside className="pointer-events-auto fixed left-3 sm:left-5 top-20 z-10 max-w-xs rounded-2xl bg-[#1c100b]/82 backdrop-blur-md border border-amber-400/20 shadow-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-white/5"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-300">
          <Award className="w-4 h-4 shrink-0" />
          <span>目標：{nextQuest.title}</span>
        </div>
        {collapsed ? (
          <ChevronDown className="w-4 h-4 text-white/70" />
        ) : (
          <ChevronUp className="w-4 h-4 text-white/70" />
        )}
      </button>

      {!collapsed && (
        <div className="px-3.5 pb-3 pt-0.5 text-xs text-white/80 space-y-2">
          <p>{nextQuest.description}</p>
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-white/70">
              進度：{currentVal} / {nextQuest.targetValue}
            </span>
            <span className="text-emerald-300">獎勵 +${nextQuest.reward}</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </aside>
  );
}
