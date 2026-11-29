import { Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function StartOverlay() {
  const { started, hasSave, startGame } = useGameStore();
  if (started) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#1c100b]">
      <img
        src={assetUrl('assets/bg/hero_cover.webp')}
        alt="Fast Food Frenzy Cover"
        className="absolute inset-0 w-full h-full object-cover opacity-65 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#140a06] via-[#140a06]/55 to-transparent" />

      <div className="relative z-10 max-w-2xl w-full mx-6 rounded-3xl bg-[#22120c]/85 backdrop-blur-xl border border-amber-400/25 p-7 sm:p-10 shadow-2xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-bold mb-4">
          <Sparkles className="w-4 h-4" />
          平板高畫質 2D 模擬經營大亨
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#fff8f0] tracking-tight drop-shadow">
          極味速食大亨
        </h1>
        <p className="mt-2 text-amber-200/90 text-sm sm:text-base font-medium">
          Fast Food Frenzy — 打造你的五星級美式精品速食帝國
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 text-left text-xs sm:text-sm">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="font-bold text-amber-300 mb-1">廚房與動線</div>
            <div className="text-white/75">自由擺設煎台、油炸機與卡座，升級設備加速出餐。</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="font-bold text-amber-300 mb-1">員工與客群</div>
            <div className="text-white/75">招募廚師、收銀與服務員，迎戰上班族與 VIP 評論家。</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="font-bold text-amber-300 mb-1">定價與財報</div>
            <div className="text-white/75">自訂餐點售價與品質研發，每天結算損益衝刺 5★！</div>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          {hasSave && (
            <button
              type="button"
              onClick={() => startGame(true)}
              className="touch-target w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 active:scale-95 text-[#1c100b] font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/30 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              繼續經營店面
            </button>
          )}

          <button
            type="button"
            onClick={() => startGame(false)}
            className={`touch-target w-full sm:w-auto px-8 py-3.5 rounded-2xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 transition active:scale-95 cursor-pointer ${
              hasSave
                ? 'bg-white/10 hover:bg-white/20 text-[#fff8f0] border border-white/20'
                : 'bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110 text-white shadow-lg shadow-red-600/35'
            }`}
          >
            {hasSave ? <RotateCcw className="w-5 h-5" /> : <Star className="w-5 h-5 fill-current" />}
            {hasSave ? '重新開立新店' : '開始營業！'}
          </button>
        </div>

        <p className="mt-4 text-xs text-white/55">
          平板操作提示：單指拖曳移動視角、雙指捏合縮放畫面，點選設備可升級或調整。
        </p>
      </div>
    </div>
  );
}
