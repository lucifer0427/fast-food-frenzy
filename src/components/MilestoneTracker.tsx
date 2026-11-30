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
    <aside className="pointer-events-auto fixed left-3 sm:left-5 top-20 z-10 max-w-xs clay-pill overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-orange-100/50"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-orange-700">
          <Award className="w-4 h-4 text-orange-500 shrink-0" />
          <span>任務：{nextQuest.title}</span>
        </div>
        {collapsed ? (
          <ChevronDown className="w-4 h-4 text-orange-700" />
        ) : (
          <ChevronUp className="w-4 h-4 text-orange-700" />
        )}
      </button>

      {!collapsed && (
        <div className="px-4 pb-3 pt-0.5 text-xs text-[#7C2D12] space-y-2 font-bold">
          <p className="text-orange-900/80">{nextQuest.description}</p>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-orange-700">
              進度：{Number.isInteger(currentVal) ? currentVal : currentVal.toFixed(1)} / {nextQuest.targetValue}
            </span>
            <span className="text-emerald-600 font-extrabold">獎勵 +${nextQuest.reward}</span>
          </div>
          <div className="h-2.5 rounded-full bg-orange-100 overflow-hidden border border-orange-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </aside>
  );
}
