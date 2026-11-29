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
    if (!previewValid) previewReason = '此格無設備可拆';
  }

  return (
    <div className="pointer-events-none fixed bottom-20 inset-x-0 z-20 flex flex-col items-center gap-2.5 px-4">
      {/* Two-step tablet confirmation bar */}
      {(build.selectedType || build.removeMode) && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#261610]/95 backdrop-blur-xl border border-amber-400/35 px-4 py-2.5 shadow-2xl">
          {!hasPreview ? (
            <span className="text-sm font-bold text-amber-200 px-2">
              {build.removeMode
                ? '請點選畫面上欲拆除的設備'
                : '請點選網格預覽擺放位置（左側為廚房區、右側為大廳）'}
            </span>
          ) : (
            <>
              <span
                className={`text-sm font-bold px-2 ${
                  previewValid ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {previewValid
                  ? build.removeMode
                    ? '確認拆除此設備？'
                    : '位置可擺放，確認放置？'
                  : previewReason}
              </span>
              {previewValid && (
                <button
                  type="button"
                  onClick={confirmBuildAction}
                  className="touch-target px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052e16] font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  確認
                </button>
              )}
              <button
                type="button"
                onClick={cancelBuildPreview}
                className="touch-target px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                重選
              </button>
            </>
          )}
        </div>
      )}

      {/* Equipment horizontal scroll tray */}
      <div className="pointer-events-auto max-w-5xl w-full rounded-2xl bg-[#1c100b]/92 backdrop-blur-xl border border-amber-400/25 p-2.5 shadow-2xl flex items-center gap-2.5 overflow-x-auto">
        {EQUIPMENT_CATALOG.map((item) => {
          const selected = build.selectedType === item.type;
          const affordable = snapshot.money >= item.cost;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => chooseBuildType(selected ? null : item.type)}
              className={`shrink-0 w-36 sm:w-40 rounded-xl p-2 text-left border transition cursor-pointer flex items-center gap-2.5 ${
                selected
                  ? 'bg-amber-500/25 border-amber-400 shadow-lg'
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <img
                src={assetUrl(`assets/${item.assetKey}`)}
                alt={item.name}
                className="w-11 h-11 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#fff8f0] truncate">{item.name}</div>
                <div
                  className={`text-xs font-extrabold ${
                    affordable ? 'text-amber-300' : 'text-red-400'
                  }`}
                >
                  ${item.cost}
                </div>
                <div className="text-[10px] text-white/55">
                  {item.zone === 'kitchen' ? '廚房區' : item.zone === 'dining' ? '大廳區' : '全區'}
                </div>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          onClick={toggleRemoveMode}
          className={`touch-target shrink-0 px-4 py-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer ${
            build.removeMode
              ? 'bg-red-500/30 border-red-400 text-red-200'
              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>拆除回收</span>
        </button>

        <button
          type="button"
          aria-label="關閉建造列"
          onClick={toggleBuildPanel}
          className="touch-target shrink-0 px-3 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
