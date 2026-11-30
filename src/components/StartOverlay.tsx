import { Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function StartOverlay() {
  const { started, hasSave, startGame } = useGameStore();
  if (started) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#FFF7ED]">
      <img
        src={assetUrl('assets/bg/hero_cover.webp')}
        alt="極味速食小老闆 3D 黏土封面"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-orange-950/35 via-transparent to-sky-200/20" />

      <div className="relative z-10 max-w-2xl w-full mx-6 clay-card p-7 sm:p-9 text-center">
        <div className="flex justify-center mb-2">
          <img
            src={assetUrl('assets/food/classic_burger.webp')}
            alt="3D 黏土漢堡"
            className="w-20 h-20 object-contain drop-shadow-md"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 border-2 border-orange-300 text-orange-700 text-xs sm:text-sm font-extrabold mb-3">
          <Sparkles className="w-4 h-4 text-orange-500" />
          3D 黏土速食店 · 小老闆大挑戰
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#9A3412] tracking-tight">
          極味速食小老闆
        </h1>
        <p className="mt-2 text-orange-700 text-sm sm:text-base font-bold">
          一起動手蓋餐廳、做漢堡、招待客人賺金幣吧！
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 text-left text-xs sm:text-sm">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5">
            <div className="font-extrabold text-sky-700 mb-1">1. 蓋好玩設備</div>
            <div className="text-sky-900/80 font-medium">放煎台、炸薯條機和可愛座位，讓餐廳變漂亮！</div>
          </div>
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5">
            <div className="font-extrabold text-amber-700 mb-1">2. 找可愛幫手</div>
            <div className="text-amber-900/80 font-medium">請廚師、收銀員和服務員一起幫忙做餐點！</div>
          </div>
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3.5">
            <div className="font-extrabold text-emerald-700 mb-1">3. 賺錢看成績</div>
            <div className="text-emerald-900/80 font-medium">決定食物賣多少錢，每天看看自己賺了多少！</div>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          {hasSave && (
            <button
              type="button"
              onClick={() => startGame(true)}
              className="clay-btn touch-target w-full sm:w-auto px-8 py-3.5 bg-gradient-to-b from-orange-400 to-orange-500 hover:brightness-105 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              繼續開我的店！
            </button>
          )}

          <button
            type="button"
            onClick={() => startGame(false)}
            className={`clay-btn touch-target w-full sm:w-auto px-8 py-3.5 font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer ${
              hasSave
                ? 'bg-sky-500 hover:bg-sky-400 text-white'
                : 'bg-gradient-to-b from-orange-400 to-orange-600 hover:brightness-105 text-white'
            }`}
          >
            {hasSave ? <RotateCcw className="w-5 h-5" /> : <Star className="w-5 h-5 fill-current" />}
            {hasSave ? '重新開一家新店' : '一起開店囉！'}
          </button>
        </div>

        <p className="mt-4 text-xs text-orange-800/70 font-bold">
          小提示：用手指滑動可以移動畫面，兩根手指捏合可以放大縮小喔！
        </p>
      </div>
    </div>
  );
}
