import { BarChart3, BookOpen, Hammer, Save, Users } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export function BottomDock() {
  const { build, toggleBuildPanel, openModal, saveGame, snapshot } = useGameStore();

  const items = [
    {
      id: 'build',
      label: '蓋設備',
      icon: Hammer,
      active: build.panelOpen,
      color: 'bg-orange-500 text-white',
      idleColor: 'bg-orange-100 text-orange-900 hover:bg-orange-200',
      onClick: toggleBuildPanel,
    },
    {
      id: 'staff',
      label: `找幫手 (${snapshot.staff.length})`,
      icon: Users,
      active: false,
      color: 'bg-sky-500 text-white',
      idleColor: 'bg-sky-100 text-sky-900 hover:bg-sky-200',
      onClick: () => openModal('staff'),
    },
    {
      id: 'menu',
      label: '調菜單',
      icon: BookOpen,
      active: false,
      color: 'bg-amber-500 text-white',
      idleColor: 'bg-amber-100 text-amber-900 hover:bg-amber-200',
      onClick: () => openModal('menu'),
    },
    {
      id: 'report',
      label: '成績單',
      icon: BarChart3,
      active: false,
      color: 'bg-emerald-500 text-white',
      idleColor: 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200',
      onClick: () => openModal('report'),
    },
    {
      id: 'save',
      label: '存檔',
      icon: Save,
      active: false,
      color: 'bg-violet-500 text-white',
      idleColor: 'bg-violet-100 text-violet-900 hover:bg-violet-200',
      onClick: () => saveGame(false),
    },
  ];

  return (
    <nav
      aria-label="小老闆功能列"
      className="pointer-events-none fixed bottom-0 inset-x-0 z-20 safe-bottom flex justify-center"
    >
      <div className="pointer-events-auto clay-pill flex items-center gap-2 sm:gap-3 px-3 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`clay-btn touch-target px-3.5 sm:px-5 py-2.5 font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer ${
                item.active ? item.color : item.idleColor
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
