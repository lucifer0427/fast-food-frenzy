import { UserMinus, UserPlus, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { STAFF_CANDIDATES } from '../game/data/catalog';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function StaffModal() {
  const { activeModal, openModal, snapshot, hireStaff, fireStaff } = useGameStore();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (activeModal === 'staff' && !dlg.open) dlg.showModal();
    if (activeModal !== 'staff' && dlg.open) dlg.close();
  }, [activeModal]);

  const roleLabel = (role: string) =>
    role === 'chef' ? '廚師' : role === 'cashier' ? '收銀員' : '外場服務員';

  const totalWages = snapshot.staff.reduce((sum, s) => sum + s.dailyWage, 0);

  return (
    <dialog
      ref={dialogRef}
      onClose={() => activeModal === 'staff' && openModal('none')}
      onClick={(e) => {
        if (e.target === dialogRef.current) openModal('none');
      }}
      className="game-dialog"
    >
      <div className="rounded-3xl bg-[#22120c] border border-amber-400/30 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#fff8f0]">員工招募與編制管理</h2>
            <p className="text-xs text-amber-200/80">
              目前在職 {snapshot.staff.length} / 14 人 · 每日總薪資 ${totalWages}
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

        <div className="p-5 overflow-y-auto space-y-6">
          {/* Current Staff */}
          <section>
            <h3 className="text-sm font-bold text-amber-300 mb-3">在職團隊</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {snapshot.staff.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={assetUrl(`assets/${s.assetKey}`)}
                      alt={s.name}
                      className="w-14 h-14 object-contain shrink-0 bg-white/5 rounded-xl p-1"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#fff8f0] truncate">{s.name}</div>
                      <div className="text-xs font-bold text-amber-300">{roleLabel(s.role)}</div>
                      <div className="text-[11px] text-white/70 mt-0.5">
                        速度 {s.speed.toFixed(2)}x · 技術 {s.skill.toFixed(2)}x · 日薪 ${s.dailyWage}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fireStaff(s.id)}
                    disabled={snapshot.staff.length <= 1}
                    className="touch-target px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 disabled:opacity-35 text-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <UserMinus className="w-4 h-4" />
                    解僱
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Candidates */}
          <section>
            <h3 className="text-sm font-bold text-emerald-300 mb-3">人才市場（招募新員工）</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAFF_CANDIDATES.map((c) => {
                const affordable = snapshot.money >= c.hireCost;
                return (
                  <div
                    key={c.candidateId}
                    className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={assetUrl(`assets/${c.assetKey}`)}
                        alt={c.name}
                        className="w-14 h-14 object-contain shrink-0 bg-white/5 rounded-xl p-1"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#fff8f0]">{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                            {roleLabel(c.role)}
                          </span>
                        </div>
                        <p className="text-xs text-white/70 mt-1">{c.bio}</p>
                        <div className="text-[11px] text-white/80 mt-1.5 font-medium">
                          速度 {c.speed.toFixed(2)}x · 技術 {c.skill.toFixed(2)}x · 日薪 ${c.dailyWage}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => hireStaff(c)}
                      disabled={!affordable || snapshot.staff.length >= 14}
                      className="touch-target w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-[#052e16] font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      招募聘用（簽約金 ${c.hireCost}）
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
}
