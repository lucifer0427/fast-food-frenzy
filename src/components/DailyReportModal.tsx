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
      <div className="clay-card overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-emerald-100/75 border-b-2 border-orange-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
            <div>
              <h2 className="text-xl font-extrabold text-[#7C2D12]">
                {isEndOfDay ? `第 ${latestReport.day} 天營業成績單` : '小老闆營業成績單'}
              </h2>
              <p className="text-xs text-emerald-700 font-bold">
                目前存錢筒 ${snapshot.money.toLocaleString()} · 餐廳評價 {snapshot.stars.toFixed(2)} ★
              </p>
            </div>
          </div>
          {!isEndOfDay && (
            <button
              type="button"
              aria-label="關閉"
              onClick={() => openModal('none')}
              className="clay-btn touch-target p-2.5 bg-white hover:bg-orange-100 text-orange-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {!latestReport ? (
            <div className="text-center py-10 text-[#7C2D12]">
              <p className="text-base font-extrabold text-orange-600">今天還在營業中喔！（晚上 22:00 打烊）</p>
              <p className="text-sm font-bold mt-2 text-orange-900/75">
                今天已經收了 ${snapshot.todayRevenue.toLocaleString()} · 招待了 {snapshot.todayServed} 位客人！
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5">
                  <div className="text-xs font-bold text-amber-800">總共收到的錢</div>
                  <div className="text-xl font-extrabold text-amber-600 mt-1">
                    +${(latestReport.revenue + latestReport.tips).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3.5">
                  <div className="text-xs font-bold text-rose-800">材料和薪水花費</div>
                  <div className="text-xl font-extrabold text-rose-600 mt-1">
                    -$
                    {(
                      latestReport.ingredientCost +
                      latestReport.staffWages +
                      latestReport.upkeepCost
                    ).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3.5">
                  <div className="text-xs font-bold text-emerald-800">今天賺到多少</div>
                  <div
                    className={`text-xl font-extrabold mt-1 ${
                      latestReport.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {latestReport.netProfit >= 0 ? '+' : ''}$
                    {latestReport.netProfit.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5">
                  <div className="text-xs font-bold text-sky-800">客人給的星星</div>
                  <div className="text-xl font-extrabold text-amber-500 mt-1 flex items-center gap-1">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                    {latestReport.avgRating.toFixed(1)}
                    <span className="text-xs font-extrabold text-sky-700 ml-1">
                      ({latestReport.starDelta >= 0 ? '+' : ''}
                      {latestReport.starDelta.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border-2 border-orange-100 p-4 space-y-2 text-sm font-bold">
                <div className="flex justify-between">
                  <span className="text-orange-900/80">賣餐點收入</span>
                  <span className="text-[#7C2D12]">+${latestReport.revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-900/80">客人開心給的小費</span>
                  <span className="text-emerald-600">+${latestReport.tips.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-900/80">買材料花費</span>
                  <span className="text-rose-600">-${latestReport.ingredientCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-900/80">給小幫手的薪水</span>
                  <span className="text-rose-600">-${latestReport.staffWages.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-900/80">水電與機器保養費</span>
                  <span className="text-rose-600">-${latestReport.upkeepCost.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t-2 border-orange-100 flex justify-between text-xs text-orange-700">
                  <span>開心用餐的客人：{latestReport.customersServed} 人</span>
                  <span>沒等到離開的客人：{latestReport.customersLost} 人</span>
                </div>
              </div>
            </>
          )}

          {isEndOfDay && (
            <button
              type="button"
              onClick={nextDay}
              className="clay-btn touch-target w-full py-4 bg-gradient-to-b from-orange-400 to-orange-500 hover:brightness-105 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              準備開第 {snapshot.day + 1} 天的店囉！
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
