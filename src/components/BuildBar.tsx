import { Check, Trash2, X } from 'lucide-react';
import { EQUIPMENT_CATALOG } from '../game/data/catalog';
import { validateEquipmentPlacement } from '../game/engine/pathfinding';
import { useGameStore } from '../store/useGameStore';
import { assetUrl } from '../utils/assets';

export function BuildBar() {
  const {
    build,
    snapshot,
    chooseBuildType,
    toggleRemoveMode,
    confirmBuildAction,
    cancelBuildPreview,
    toggleBuildPanel,
  } = useGameStore();

  if (!build.panelOpen) return null;

  const hasPreview = build.previewGx !== null && build.previewGy !== null;
  let previewValid = false;
  let previewReason = '';

  if (hasPreview && build.selectedType) {
    const check = validateEquipmentPlacement(
      build.selectedType,
      build.previewGx!,
      build.previewGy!,
      snapshot.equipment,
    );
    previewValid = check.valid;
    previewReason = check.reason ?? '';
  } else if (hasPreview && build.removeMode) {
    previewValid = snapshot.equipment.some(
      (e) => e.gx === build.previewGx && e.gy === build.previewGy,
    );
    if (!previewValid) previewReason = '這裡沒有設備喔！';
  }

  return (
    <div className="pointer-events-none fixed bottom-22 inset-x-0 z-20 flex flex-col items-center gap-2.5 px-4">
      {(build.selectedType || build.removeMode) && (
        <div className="pointer-events-auto clay-pill flex items-center gap-3 px-4 py-2.5">
          {!hasPreview ? (
            <span className="text-sm font-extrabold text-orange-800 px-2">
              {build.removeMode
                ? '點一下想要收起來的設備'
                : '點一下地板格子看位置（左邊藍色是廚房、右邊黃色是用餐區）'}
            </span>
          ) : (
            <>
              <span
                className={`text-sm font-extrabold px-2 ${
                  previewValid ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {previewValid
                  ? build.removeMode
                    ? '確定要收起來嗎？'
                    : '這個位子剛剛好！要放這裡嗎？'
                  : previewReason}
              </span>
              {previewValid && (
                <button
                  type="button"
                  onClick={confirmBuildAction}
                  className="clay-btn touch-target px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  確定！
                </button>
              )}
              <button
                type="button"
                onClick={cancelBuildPreview}
                className="clay-btn touch-target px-3.5 py-2 bg-orange-100 hover:bg-orange-200 text-orange-800 font-extrabold text-sm flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                重選
              </button>
            </>
          )}
        </div>
      )}

      <div className="pointer-events-auto max-w-5xl w-full clay-card p-2.5 flex items-center gap-2.5 overflow-x-auto">
        {EQUIPMENT_CATALOG.map((item) => {
          const selected = build.selectedType === item.type;
          const affordable = snapshot.money >= item.cost;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => chooseBuildType(selected ? null : item.type)}
              className={`shrink-0 w-40 rounded-2xl p-2.5 text-left border-2 transition cursor-pointer flex items-center gap-2.5 ${
                selected
                  ? 'bg-orange-100 border-orange-400 shadow-md scale-[1.02]'
                  : 'bg-white border-orange-100 hover:border-orange-300'
              }`}
            >
              <img
                src={assetUrl(`assets/${item.assetKey}`)}
                alt={item.name}
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#7C2D12] truncate">{item.name}</div>
                <div
                  className={`text-xs font-extrabold ${
                    affordable ? 'text-orange-600' : 'text-rose-500'
                  }`}
                >
                  ${item.cost}
                </div>
                <div className="text-[10px] font-bold text-orange-800/60">
                  {item.zone === 'kitchen' ? '廚房區' : item.zone === 'dining' ? '用餐區' : '隨便放'}
                </div>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          onClick={toggleRemoveMode}
          className={`clay-btn touch-target shrink-0 px-4 py-3 border-2 font-extrabold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer ${
            build.removeMode
              ? 'bg-rose-500 border-rose-300 text-white'
              : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>收起設備</span>
        </button>

        <button
          type="button"
          aria-label="關閉蓋設備"
          onClick={toggleBuildPanel}
          className="clay-btn touch-target shrink-0 px-3 py-3 bg-orange-100 hover:bg-orange-200 text-orange-800 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
