import { UtensilsCrossed } from 'lucide-react';

interface LoadingScreenProps {
  progress: number;
}

export function LoadingScreen({ progress }: LoadingScreenProps) {
  const pct = Math.min(100, Math.round(progress * 100));
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFF7ED] text-[#7C2D12] p-6">
      <div className="clay-card p-8 flex flex-col items-center max-w-sm w-full">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg">
            <UtensilsCrossed className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-[#9A3412]">
              極味速食小老闆
            </h1>
            <p className="text-xs text-orange-600 font-bold">3D 黏土廚房正在準備中…</p>
          </div>
        </div>

        <div className="w-full h-5 rounded-full bg-orange-100 overflow-hidden border-2 border-orange-200 p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-400 via-amber-400 to-emerald-400 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-3 text-base font-extrabold text-orange-600">{pct}%</p>
      </div>
    </div>
  );
}
