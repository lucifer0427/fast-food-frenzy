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
      <div className="pointer-events-auto fixed right-4 top-20 z-20 w-80 clay-card p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src={assetUrl(`assets/${cat.assetKey}`)}
              alt={cat.name}
              className="w-14 h-14 object-contain rounded-2xl bg-orange-100/70 p-1"
            />
            <div>
              <h3 className="font-extrabold text-base text-[#7C2D12]">{cat.name}</h3>
              <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-extrabold">
                等級 {eq.level} / {cat.maxLevel}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="關閉"
            onClick={() => selectEntity(null)}
            className="touch-target p-2 rounded-xl hover:bg-orange-100 text-orange-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2.5 text-xs text-orange-900/80 font-medium leading-relaxed">{cat.description}</p>

        <div className="mt-3 flex items-center justify-between text-xs font-bold text-orange-800 bg-orange-100/60 rounded-2xl px-3 py-2">
          <span>每天電費：${cat.dailyUpkeep}</span>
          <span>漂亮度：+{cat.decorBonus}</span>
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          {canUpgrade ? (
            <button
              type="button"
              onClick={() => upgradeSelectedEquipment(eq.id)}
              disabled={snapshot.money < upgradeCost}
              className="clay-btn touch-target flex-1 px-3 py-2.5 bg-orange-500 hover:bg-orange-400 disabled:opacity-45 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowUpCircle className="w-4 h-4" />
              變更好用 (${upgradeCost})
            </button>
          ) : (
            <div className="flex-1 text-center py-2.5 rounded-2xl bg-emerald-100 text-emerald-700 text-xs font-extrabold">
              已經是最棒的囉！
            </div>
          )}

          <button
            type="button"
            aria-label="收起設備"
            onClick={() => removeSelectedEquipment(eq.id)}
            className="clay-btn touch-target px-3.5 py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-sm flex items-center justify-center gap-1 cursor-pointer"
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
    const roleName = s.role === 'chef' ? '廚師' : s.role === 'cashier' ? '收銀員' : '服務員';
    return (
      <div className="pointer-events-auto fixed right-4 top-20 z-20 w-72 clay-card p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <img src={assetUrl(`assets/${s.assetKey}`)} alt={s.name} className="w-12 h-12 object-contain" />
            <div>
              <h3 className="font-extrabold text-[#7C2D12]">{s.name}</h3>
              <span className="text-xs text-sky-600 font-extrabold">{roleName}</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="關閉"
            onClick={() => selectEntity(null)}
            className="touch-target p-2 rounded-xl hover:bg-orange-100 text-orange-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-2 text-xs text-orange-900/80 font-medium">{s.bio}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs bg-orange-100/60 rounded-2xl p-2 font-bold">
          <div>
            <div className="text-orange-700/70">動作速度</div>
            <div className="text-orange-600">{s.speed.toFixed(1)}x</div>
          </div>
          <div>
            <div className="text-orange-700/70">料理手藝</div>
            <div className="text-emerald-600">{s.skill.toFixed(1)}x</div>
          </div>
          <div>
            <div className="text-orange-700/70">每天薪水</div>
            <div className="text-[#7C2D12]">${s.dailyWage}</div>
          </div>
        </div>
      </div>
    );
  }

  const cust = sim.customers.find((c) => c.id === selectedEntity.id);
  if (!cust) return null;
  const item = snapshot.menu.find((m) => m.id === cust.desiredItemId);
  const typeLabel = cust.type === 'vip' ? '美食評論家客人' : cust.type === 'office' ? '上班族客人' : '學生客人';

  return (
    <div className="pointer-events-auto fixed right-4 top-20 z-20 w-72 clay-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src={assetUrl(`assets/${cust.assetKey}`)} alt={cust.name} className="w-12 h-12 object-contain" />
          <div>
            <h3 className="font-extrabold text-[#7C2D12]">{cust.name}</h3>
            <span className="text-xs text-orange-600 font-extrabold">{typeLabel}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="關閉"
          onClick={() => selectEntity(null)}
          className="touch-target p-2 rounded-xl hover:bg-orange-100 text-orange-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-3 text-xs text-[#7C2D12] font-bold space-y-1.5">
        <div>想吃的餐點：<span className="text-orange-600">{item?.name ?? '餐點'}</span></div>
        <div>開心等待度：{Math.max(0, Math.round((cust.patience / cust.maxPatience) * 100))}%</div>
      </div>
    </div>
  );
}
