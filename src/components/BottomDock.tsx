import { BarChart3, BookOpen, Hammer, Save, Users } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export function BottomDock() {
  const { build, toggleBuildPanel, openModal, saveGame, snapshot } = useGameStore();

  const items = [
    {
      id: 'build',
      label: '建造佈置',
      icon: Hammer,
      active: build.panelOpen,
      onClick: toggleBuildPanel,
    },
    {
      id: 'staff',
      label: `員工 (${snapshot.staff.length})`,
      icon: Users,
      active: false,
      onClick: () => openModal('staff'),
    },
    {
      id: 'menu',
      label: '菜單定價',
      icon: BookOpen,
      active: false,
      onClick: () => openModal('menu'),
    },
    {
      id: 'report',
      label: '財務報表',
      icon: BarChart3,
      active: false,
      onClick: () => openModal('report'),
    },
    {
      id: 'save',
      label: '存檔',
      icon: Save,
      active: false,
      onClick: () => saveGame(false),
    },
  ];

  return (
    <nav
      aria-label="經營功能列"
      className="pointer-events-none fixed bottom-0 inset-x-0 z-20 safe-bottom flex justify-center"
    >
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 rounded-2xl bg-[#1c100b]/88 backdrop-blur-xl border border-amber-400/25 px-3 py-2 shadow-2xl">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`touch-target px-3.5 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition active:scale-95 cursor-pointer ${
                item.active
                  ? 'bg-amber-500 text-[#1c100b] shadow-lg shadow-amber-500/30'
                  : 'bg-white/10 hover:bg-white/20 text-[#fff8f0]'
              }`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
