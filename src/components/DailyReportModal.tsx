import { ArrowRight, Star, TrendingUp, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export function DailyReportModal() {
  const { activeModal, openModal, snapshot, sim, nextDay } = useGameStore();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (activeModal === 'report' && !dlg.open) dlg.showModal();
    if (activeModal !== 'report' && dlg.open) dlg.close();
  }, [activeModal]);

  const latestReport = snapshot.reports[snapshot.reports.length - 1];
  const isEndOfDay = sim.dayEndedPending && latestReport?.day === snapshot.day;

  return (
    <dialog
      ref={dialogRef}
      onClose={() => {
        if (!isEndOfDay && activeModal === 'report') openModal('none');
      }}
      onClick={(e) => {
        if (!isEndOfDay && e.target === dialogRef.current) openModal('none');
      }}
      className="game-dialog"
    >
      <div className="rounded-3xl bg-[#22120c] border border-amber-400/30 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="text-xl font-extrabold text-[#fff8f0]">
                {isEndOfDay ? `第 ${latestReport.day} 天打烊結算報表` : '經營財務與歷史報表'}
              </h2>
              <p className="text-xs text-amber-200/80">
                目前總資金 ${snapshot.money.toLocaleString()} · 餐廳星等 {snapshot.stars.toFixed(2)} ★
              </p>
            </div>
          </div>
          {!isEndOfDay && (
            <button
              type="button"
              aria-label="關閉視窗"
              onClick={() => openModal('none')}
              className="touch-target p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {!latestReport ? (
            <div className="text-center py-10 text-white/70">
              <p className="text-base font-bold text-amber-200">今日尚未打烊（22:00 結算）</p>
              <p className="text-sm mt-2">
                今日即時營收：${snapshot.todayRevenue.toLocaleString()} · 已服務 {snapshot.todayServed} 位顧客
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-white/60">餐點營收＋小費</div>
                  <div className="text-xl font-extrabold text-amber-300 mt-1">
                    +${(latestReport.revenue + latestReport.tips).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-white/60">食材與營運支出</div>
                  <div className="text-xl font-extrabold text-red-300 mt-1">
                    -$
                    {(
                      latestReport.ingredientCost +
                      latestReport.staffWages +
                      latestReport.upkeepCost
                    ).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-white/60">當日淨利</div>
                  <div
                    className={`text-xl font-extrabold mt-1 ${
                      latestReport.netProfit >= 0 ? 'text-emerald-300' : 'text-red-400'
                    }`}
                  >
                    {latestReport.netProfit >= 0 ? '+' : ''}$
                    {latestReport.netProfit.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-white/60">顧客滿意與星等</div>
                  <div className="text-xl font-extrabold text-yellow-300 mt-1 flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    {latestReport.avgRating.toFixed(1)}
                    <span className="text-xs font-bold text-white/75 ml-1">
                      ({latestReport.starDelta >= 0 ? '+' : ''}
                      {latestReport.starDelta.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/75">餐點銷售收入</span>
                  <span className="font-bold text-white">${latestReport.revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/75">顧客額外小費</span>
                  <span className="font-bold text-emerald-300">+${latestReport.tips.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/75">食材原料成本</span>
                  <span className="font-bold text-red-300">-${latestReport.ingredientCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/75">員工日薪總計</span>
                  <span className="font-bold text-red-300">-${latestReport.staffWages.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/75">店面與設備維護費</span>
                  <span className="font-bold text-red-300">-${latestReport.upkeepCost.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between text-xs text-white/70">
                  <span>成功服務：{latestReport.customersServed} 人</span>
                  <span>耐心耗盡離開：{latestReport.customersLost} 人</span>
                </div>
              </div>
            </>
          )}

          {isEndOfDay && (
            <button
              type="button"
              onClick={nextDay}
              className="touch-target w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-[#1c100b] font-extrabold text-base flex items-center justify-center gap-2 shadow-xl cursor-pointer"
            >
              開始第 {snapshot.day + 1} 天營業
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
