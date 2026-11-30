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
    grill: '要用鐵板煎台',
    fryer: '要用油炸機',
    drink_machine: '要用飲料機',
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
      <div className="clay-card overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-amber-100/75 border-b-2 border-orange-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#7C2D12]">小老闆的菜單與定價</h2>
            <p className="text-xs text-orange-700 font-bold">
              賣太貴大家會捨不得買，價錢剛剛好才會大受歡迎喔！
            </p>
          </div>
          <button
            type="button"
            aria-label="關閉"
            onClick={() => openModal('none')}
            className="clay-btn touch-target p-2.5 bg-white hover:bg-orange-100 text-orange-800 cursor-pointer"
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

            const demandLabel =
              demand >= 1.1
                ? '超搶手！大家排隊買'
                : demand >= 0.85
                  ? '剛剛好！大家喜歡'
                  : '有點貴囉，買的人變少';

            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 shadow-sm ${
                  item.unlocked ? 'bg-white border-orange-200' : 'bg-orange-50/70 border-orange-100'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={assetUrl(`assets/${item.assetKey}`)}
                    alt={item.name}
                    className={`w-16 h-16 object-contain shrink-0 rounded-2xl bg-orange-50 p-1.5 ${
                      !item.unlocked ? 'grayscale opacity-60' : ''
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-[#7C2D12] truncate">
                        {item.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[11px] font-extrabold text-sky-700 shrink-0">
                        {stationNames[item.station]}
                      </span>
                    </div>
                    <p className="text-xs text-orange-900/75 font-medium mt-1">{item.description}</p>
                    {item.unlocked && !hasStation && (
                      <p className="text-[11px] text-rose-600 font-extrabold mt-1">
                        記得去「蓋設備」放這台機器，客人才點得到喔！
                      </p>
                    )}
                  </div>
                </div>

                {item.unlocked ? (
                  <div className="space-y-3 pt-2 border-t-2 border-orange-100">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#7C2D12]">
                        賣 <strong className="text-orange-600 text-sm">${item.price}</strong>
                        <span className="text-orange-700/70 ml-1">
                          − 材料 ${item.baseCost} = 每份賺 <strong className="text-emerald-600">+${profit}</strong>
                        </span>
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
                      <div className="space-y-1">
                        <div
                          className={`text-xs font-extrabold ${
                            demand >= 1.1
                              ? 'text-emerald-600'
                              : demand >= 0.85
                                ? 'text-orange-600'
                                : 'text-rose-600'
                          }`}
                        >
                          {demandLabel}
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          {Array.from({ length: 3 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-4 h-4 ${
                                idx < item.qualityLevel
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-orange-200'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-orange-800/75">美味程度</span>
                        </div>
                      </div>

                      {item.qualityLevel < 3 ? (
                        <button
                          type="button"
                          onClick={() => upgradeMenuQuality(item.id)}
                          disabled={snapshot.money < upgradeCost}
                          className="clay-btn touch-target px-3.5 py-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          變得更美味 (${upgradeCost})
                        </button>
                      ) : (
                        <span className="text-xs font-extrabold text-emerald-600">超級美味滿分！</span>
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
                    className="clay-btn touch-target w-full py-2.5 bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-[#7C2D12] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    學會做這道菜（${item.unlockCost} · 需要 {item.unlockStars} ★）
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
