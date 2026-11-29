import { Lock, Sparkles, Star, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { calculateDemandMultiplier } from '../game/engine/economy';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function MenuModal() {
  const {
    activeModal,
    openModal,
    snapshot,
    setMenuPrice,
    unlockMenuItem,
    upgradeMenuQuality,
  } = useGameStore();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (activeModal === 'menu' && !dlg.open) dlg.showModal();
    if (activeModal !== 'menu' && dlg.open) dlg.close();
  }, [activeModal]);

  const stationNames: Record<string, string> = {
    grill: '需鐵板煎台',
    fryer: '需雙槽油炸機',
    drink_machine: '需氣泡奶昔機',
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={() => activeModal === 'menu' && openModal('none')}
      onClick={(e) => {
        if (e.target === dialogRef.current) openModal('none');
      }}
      className="game-dialog"
    >
      <div className="rounded-3xl bg-[#22120c] border border-amber-400/30 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#fff8f0]">菜單研發與定價策略</h2>
            <p className="text-xs text-amber-200/80">
              調整售價可影響顧客點單意願與毛利率；升級配方可提升美味評分
            </p>
          </div>
          <button
            type="button"
            aria-label="關閉視窗"
            onClick={() => openModal('none')}
            className="touch-target p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {snapshot.menu.map((item) => {
            const demand = calculateDemandMultiplier(item);
            const profit = item.price - item.baseCost;
            const hasStation = snapshot.equipment.some((e) => e.type === item.station);
            const upgradeCost = 300 * item.qualityLevel;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  item.unlocked
                    ? 'bg-white/5 border-white/15'
                    : 'bg-black/25 border-white/10'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={assetUrl(`assets/${item.assetKey}`)}
                    alt={item.name}
                    className={`w-16 h-16 object-contain shrink-0 rounded-2xl bg-white/5 p-1.5 ${
                      !item.unlocked ? 'grayscale opacity-60' : ''
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-[#fff8f0] truncate">
                        {item.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-amber-200 shrink-0">
                        {stationNames[item.station]}
                      </span>
                    </div>
                    <p className="text-xs text-white/70 mt-1">{item.description}</p>
                    {item.unlocked && !hasStation && (
                      <p className="text-[11px] text-red-300 font-bold mt-1">
                        ⚠ 廚房尚未擺放對應設備，顧客暫無法點此餐點
                      </p>
                    )}
                  </div>
                </div>

                {item.unlocked ? (
                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white/75">
                        售價：<strong className="text-amber-300 text-sm">${item.price}</strong>
                        <span className="text-white/50 ml-1.5">
                          (毛利 +${profit})
                        </span>
                      </span>
                      <span
                        className={`font-bold ${
                          demand >= 1.05
                            ? 'text-emerald-300'
                            : demand >= 0.8
                              ? 'text-amber-200'
                              : 'text-red-300'
                        }`}
                      >
                        需求度 {Math.round(demand * 100)}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min={item.minPrice}
                      max={item.maxPrice}
                      step={5}
                      value={item.price}
                      onChange={(e) => setMenuPrice(item.id, Number(e.target.value))}
                      className="tablet-slider w-full"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-xs font-bold text-yellow-300">
                        {Array.from({ length: 3 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < item.qualityLevel
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-white/20'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-white/75">配方品質</span>
                      </div>

                      {item.qualityLevel < 3 ? (
                        <button
                          type="button"
                          onClick={() => upgradeMenuQuality(item.id)}
                          disabled={snapshot.money < upgradeCost}
                          className="touch-target px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-[#1c100b] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          研發升級 (${upgradeCost})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-300">頂級配方</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => unlockMenuItem(item.id)}
                    disabled={
                      snapshot.stars < item.unlockStars || snapshot.money < item.unlockCost
                    }
                    className="touch-target w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-45 border border-amber-400/35 text-amber-200 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    解鎖研發（${item.unlockCost} · 需 {item.unlockStars} ★）
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
