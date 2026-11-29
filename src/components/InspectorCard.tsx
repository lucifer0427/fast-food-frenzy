import { ArrowUpCircle, Trash2, X } from 'lucide-react';
import { getEquipmentCatalog } from '../game/data/catalog';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function InspectorCard() {
  const {
    selectedEntity,
    snapshot,
    sim,
    selectEntity,
    upgradeSelectedEquipment,
    removeSelectedEquipment,
  } = useGameStore();

  if (!selectedEntity) return null;

  if (selectedEntity.kind === 'equipment') {
    const eq = snapshot.equipment.find((e) => e.id === selectedEntity.id);
    if (!eq) return null;
    const cat = getEquipmentCatalog(eq.type);
    const canUpgrade = eq.level < cat.maxLevel;
    const upgradeCost = cat.upgradeBaseCost * eq.level;

    return (
      <div className="pointer-events-auto fixed right-4 top-20 z-20 w-80 rounded-2xl bg-[#1c100b]/92 backdrop-blur-xl border border-amber-400/30 p-4 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src={assetUrl(`assets/${cat.assetKey}`)}
              alt={cat.name}
              className="w-14 h-14 object-contain rounded-xl bg-white/5 p-1"
            />
            <div>
              <h3 className="font-extrabold text-base text-[#fff8f0]">{cat.name}</h3>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                Lv.{eq.level} / {cat.maxLevel}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="關閉檢視"
            onClick={() => selectEntity(null)}
            className="touch-target p-2 rounded-xl hover:bg-white/10 text-white/75 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2.5 text-xs text-white/75 leading-relaxed">{cat.description}</p>

        <div className="mt-3 flex items-center justify-between text-xs text-white/70 bg-white/5 rounded-xl px-3 py-2">
          <span>每日維護費：${cat.dailyUpkeep}</span>
          <span>裝潢加分：+{cat.decorBonus}</span>
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          {canUpgrade ? (
            <button
              type="button"
              onClick={() => upgradeSelectedEquipment(eq.id)}
              disabled={snapshot.money < upgradeCost}
              className="touch-target flex-1 px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-[#1c100b] font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowUpCircle className="w-4 h-4" />
              升級 (${upgradeCost})
            </button>
          ) : (
            <div className="flex-1 text-center py-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              已達最高等級
            </div>
          )}

          <button
            type="button"
            aria-label="拆除設備"
            onClick={() => removeSelectedEquipment(eq.id)}
            className="touch-target px-3.5 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-300 font-bold text-sm flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (selectedEntity.kind === 'staff') {
    const s = snapshot.staff.find((m) => m.id === selectedEntity.id);
    if (!s) return null;
    const roleName = s.role === 'chef' ? '廚師' : s.role === 'cashier' ? '收銀員' : '外場服務員';
    return (
      <div className="pointer-events-auto fixed right-4 top-20 z-20 w-72 rounded-2xl bg-[#1c100b]/92 backdrop-blur-xl border border-amber-400/30 p-4 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img src={assetUrl(`assets/${s.assetKey}`)} alt={s.name} className="w-12 h-12 object-contain" />
            <div>
              <h3 className="font-extrabold text-[#fff8f0]">{s.name}</h3>
              <span className="text-xs text-amber-300 font-bold">{roleName}</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="關閉檢視"
            onClick={() => selectEntity(null)}
            className="touch-target p-2 rounded-xl hover:bg-white/10 text-white/75 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-2 text-xs text-white/75">{s.bio}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs bg-white/5 rounded-xl p-2">
          <div>
            <div className="text-white/55">速度</div>
            <div className="font-bold text-amber-300">{s.speed.toFixed(2)}x</div>
          </div>
          <div>
            <div className="text-white/55">技術</div>
            <div className="font-bold text-emerald-300">{s.skill.toFixed(2)}x</div>
          </div>
          <div>
            <div className="text-white/55">日薪</div>
            <div className="font-bold text-white">${s.dailyWage}</div>
          </div>
        </div>
      </div>
    );
  }

  const cust = sim.customers.find((c) => c.id === selectedEntity.id);
  if (!cust) return null;
  const item = snapshot.menu.find((m) => m.id === cust.desiredItemId);
  const typeLabel = cust.type === 'vip' ? '美食評論家 VIP' : cust.type === 'office' ? '上班族' : '學生族群';

  return (
    <div className="pointer-events-auto fixed right-4 top-20 z-20 w-72 rounded-2xl bg-[#1c100b]/92 backdrop-blur-xl border border-amber-400/30 p-4 shadow-2xl">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src={assetUrl(`assets/${cust.assetKey}`)} alt={cust.name} className="w-12 h-12 object-contain" />
          <div>
            <h3 className="font-extrabold text-[#fff8f0]">{cust.name}</h3>
            <span className="text-xs text-amber-300 font-bold">{typeLabel}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="關閉檢視"
          onClick={() => selectEntity(null)}
          className="touch-target p-2 rounded-xl hover:bg-white/10 text-white/75 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-3 text-xs text-white/80 space-y-1.5">
        <div>想點餐點：<span className="font-bold text-amber-200">{item?.name ?? '餐點'}</span></div>
        <div>剩餘耐心：{Math.max(0, Math.round((cust.patience / cust.maxPatience) * 100))}%</div>
      </div>
    </div>
  );
}
