import { UtensilsCrossed } from 'lucide-react';

interface LoadingScreenProps {
  progress: number;
}

export function LoadingScreen({ progress }: LoadingScreenProps) {
  const pct = Math.min(100, Math.round(progress * 100));
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1c100b] text-[#fff8f0] p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-red-900/40">
          <UtensilsCrossed className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide">
            Fast Food Frenzy
          </h1>
          <p className="text-xs text-amber-300/80 font-medium">極味速食大亨 · 高畫質引擎載入中</p>
        </div>
      </div>

      <div className="w-full max-w-sm h-3.5 rounded-full bg-white/10 overflow-hidden border border-white/10">
        <div
          className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300 transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2.5 text-sm font-semibold text-amber-200/90">{pct}%</p>
    </div>
  );
}
