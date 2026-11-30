import {
  Clock,
  Coins,
  FastForward,
  Flame,
  Maximize2,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameSpeed } from '../game/types/game';
import { useGameStore } from '../store/useGameStore';

interface TopHudProps {
  onResetCamera: () => void;
}

function formatClock(minuteOfDay: number): string {
  const total = Math.floor(minuteOfDay);
  const hh = Math.floor(total / 60)
    .toString()
    .padStart(2, '0');
  const mm = (total % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function TopHud({ onResetCamera }: TopHudProps) {
  const { snapshot, muted, setSpeed, toggleMute } = useGameStore();

  const speeds: Array<{ value: GameSpeed; label: string }> = [
    { value: 0, label: '暫停' },
    { value: 1, label: '1x' },
    { value: 2, label: '2x' },
    { value: 3, label: '3x' },
  ];

  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-20 safe-top flex flex-nowrap items-center justify-between gap-2">
      {/* Left: Day, Money, Stars */}
      <div className="pointer-events-auto clay-pill flex items-center gap-2 px-3 py-1.5 shrink-0">
        <div className="flex items-center gap-1.5 pr-2 border-r-2 border-orange-200">
          <span className="px-2.5 py-0.5 rounded-xl bg-orange-500 text-white text-xs font-extrabold whitespace-nowrap shadow-sm">
            第 {snapshot.day} 天
          </span>
          {snapshot.isRushHour && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-600 text-xs font-extrabold animate-pulse whitespace-nowrap">
              <Flame className="w-3.5 h-3.5" />
              人潮來了！
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-amber-600 font-extrabold text-sm sm:text-base whitespace-nowrap">
          <Coins className="w-4 h-4 text-amber-500" />
          <span>${snapshot.money.toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-1 pl-2 border-l-2 border-orange-200 text-amber-600 font-extrabold text-sm whitespace-nowrap">
          <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
          <span>{snapshot.stars.toFixed(1)}</span>
        </div>

        <div className="hidden lg:flex items-center gap-1 pl-2 border-l-2 border-orange-200 text-xs text-orange-800 font-bold whitespace-nowrap">
          <span>已招待 {snapshot.todayServed} 人</span>
        </div>
      </div>

      {/* Right: Clock, Speed Controls, Camera Reset, Mute */}
      <div className="pointer-events-auto clay-pill flex items-center gap-1.5 px-2.5 py-1.5 shrink-0">
        <div className="flex items-center gap-1 px-1.5 text-sm font-extrabold text-[#7C2D12] tabular-nums whitespace-nowrap">
          <Clock className="w-4 h-4 text-sky-500" />
          <span>{formatClock(snapshot.minuteOfDay)}</span>
        </div>

        <div className="flex items-center gap-1 bg-orange-100/80 p-1 rounded-2xl">
          {speeds.map((sp) => {
            const active = snapshot.speed === sp.value;
            return (
              <button
                key={sp.value}
                type="button"
                aria-label={`設定速度 ${sp.label}`}
                onClick={() => setSpeed(sp.value)}
                className={`touch-target px-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-orange-500 text-white shadow'
                    : 'text-orange-900/75 hover:bg-orange-200/70'
                }`}
              >
                {sp.value === 0 ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : sp.value === 1 ? (
                  <Play className="w-3 h-3 fill-current" />
                ) : (
                  <FastForward className="w-3 h-3" />
                )}
                <span>{sp.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="看全部"
          onClick={onResetCamera}
          className="clay-btn touch-target px-2.5 bg-sky-100 hover:bg-sky-200 text-sky-700 flex items-center justify-center cursor-pointer"
          title="回到標準視角"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label={muted ? '開啟聲音' : '關掉聲音'}
          onClick={toggleMute}
          className="clay-btn touch-target px-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 flex items-center justify-center cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
        </button>
      </div>
    </header>
  );
}
