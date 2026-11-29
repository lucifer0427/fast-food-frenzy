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
      {/* Left: Brand, Day, Money, Stars */}
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-[#1c100b]/85 backdrop-blur-md border border-amber-400/20 px-3 py-1.5 shadow-xl shrink-0">
        <div className="flex items-center gap-1.5 pr-2 border-r border-white/15">
          <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-xs font-extrabold whitespace-nowrap">
            第 {snapshot.day} 天
          </span>
          {snapshot.isRushHour && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400/50 text-amber-300 text-xs font-bold animate-pulse whitespace-nowrap">
              <Flame className="w-3.5 h-3.5" />
              尖峰潮
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-amber-300 font-extrabold text-sm sm:text-base whitespace-nowrap">
          <Coins className="w-4 h-4 text-amber-400" />
          <span>${snapshot.money.toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-1 pl-2 border-l border-white/15 text-yellow-300 font-bold text-sm whitespace-nowrap">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span>{snapshot.stars.toFixed(1)}</span>
        </div>

        <div className="hidden lg:flex items-center gap-1 pl-2 border-l border-white/15 text-xs text-white/75 font-medium whitespace-nowrap">
          <span>已服務 {snapshot.todayServed} 人</span>
        </div>
      </div>

      {/* Right: Clock, Speed Controls, Camera Reset, Mute */}
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl bg-[#1c100b]/85 backdrop-blur-md border border-amber-400/20 px-2.5 py-1.5 shadow-xl shrink-0">
        <div className="flex items-center gap-1 px-1.5 text-sm font-bold text-[#fff8f0] tabular-nums whitespace-nowrap">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>{formatClock(snapshot.minuteOfDay)}</span>
        </div>

        <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-xl">
          {speeds.map((sp) => {
            const active = snapshot.speed === sp.value;
            return (
              <button
                key={sp.value}
                type="button"
                aria-label={`設定速度 ${sp.label}`}
                onClick={() => setSpeed(sp.value)}
                className={`touch-target px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-500 text-[#1c100b] shadow'
                    : 'text-white/80 hover:bg-white/10'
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
          aria-label="重置視角"
          onClick={onResetCamera}
          className="touch-target px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition cursor-pointer"
          title="重置攝影機視角"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label={muted ? '開啟音效' : '靜音'}
          onClick={toggleMute}
          className="touch-target px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>
      </div>
    </header>
  );
}
