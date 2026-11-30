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
    role === 'chef' ? '廚師' : role === 'cashier' ? '收銀員' : '服務員';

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
      <div className="clay-card overflow-hidden flex flex-col max-h-[86dvh]">
        <div className="px-6 py-4 bg-sky-100/70 border-b-2 border-orange-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#7C2D12]">找可愛小幫手</h2>
            <p className="text-xs text-sky-700 font-bold">
              目前有 {snapshot.staff.length} / 18 位幫手 · 每天總薪水 ${totalWages}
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

        <div className="p-5 overflow-y-auto space-y-6">
          <section>
            <h3 className="text-sm font-extrabold text-orange-700 mb-3">店裡的小幫手</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {snapshot.staff.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white border-2 border-orange-100 p-3.5 flex items-center justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={assetUrl(`assets/${s.assetKey}`)}
                      alt={s.name}
                      className="w-14 h-14 object-contain shrink-0 bg-orange-50 rounded-2xl p-1"
                    />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#7C2D12] truncate">{s.name}</div>
                      <div className="text-xs font-extrabold text-sky-600">{roleLabel(s.role)}</div>
                      <div className="text-[11px] font-bold text-orange-800/75 mt-0.5">
                        速度 {s.speed.toFixed(1)}x · 手藝 {s.skill.toFixed(1)}x · 薪水 ${s.dailyWage}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fireStaff(s.id)}
                    disabled={snapshot.staff.length <= 1}
                    className="clay-btn touch-target px-3 py-2 bg-rose-100 hover:bg-rose-200 disabled:opacity-35 text-rose-700 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <UserMinus className="w-4 h-4" />
                    請他休息
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-extrabold text-emerald-700 mb-3">邀請新幫手加入</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAFF_CANDIDATES.map((c) => {
                const affordable = snapshot.money >= c.hireCost;
                return (
                  <div
                    key={c.candidateId}
                    className="rounded-2xl bg-white border-2 border-orange-100 p-3.5 flex flex-col justify-between gap-3 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={assetUrl(`assets/${c.assetKey}`)}
                        alt={c.name}
                        className="w-14 h-14 object-contain shrink-0 bg-orange-50 rounded-2xl p-1"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#7C2D12]">{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[11px] font-extrabold">
                            {roleLabel(c.role)}
                          </span>
                        </div>
                        <p className="text-xs text-orange-900/75 font-medium mt-1">{c.bio}</p>
                        <div className="text-[11px] font-bold text-orange-800/80 mt-1.5">
                          速度 {c.speed.toFixed(1)}x · 手藝 {c.skill.toFixed(1)}x · 每天薪水 ${c.dailyWage}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => hireStaff(c)}
                      disabled={!affordable || snapshot.staff.length >= 18}
                      className="clay-btn touch-target w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      請他來幫忙（簽約 ${c.hireCost}）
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
