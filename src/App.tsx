import { useEffect, useRef } from 'react';
import { BottomDock } from './components/BottomDock';
import { BuildBar } from './components/BuildBar';
import { DailyReportModal } from './components/DailyReportModal';
import { InspectorCard } from './components/InspectorCard';
import { LoadingScreen } from './components/LoadingScreen';
import { MenuModal } from './components/MenuModal';
import { MilestoneTracker } from './components/MilestoneTracker';
import { StaffModal } from './components/StaffModal';
import { StartOverlay } from './components/StartOverlay';
import { TopHud } from './components/TopHud';
import { soundEngine } from './game/audio/SoundEngine';
import { DinerRenderer } from './game/renderer/DinerRenderer';
import { useGameStore } from './store/useGameStore';

export function App() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<DinerRenderer | null>(null);

  const {
    sim,
    started,
    loadProgress,
    build,
    selectedEntity,
    toasts,
    setLoadProgress,
    syncSnapshot,
    setBuildPreviewTile,
    selectEntity,
    openModal,
    pushToast,
    saveGame,
  } = useGameStore();

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const renderer = new DinerRenderer(host, sim, {
      onGridTap: (gx, gy) => setBuildPreviewTile(gx, gy),
      onSelectEntity: (sel) => selectEntity(sel),
      onLoadProgress: (p) => setLoadProgress(p),
    });
    rendererRef.current = renderer;
    void renderer.init();

    const unsubEvents = sim.onEvent((ev) => {
      if (ev.type === 'MONEY_EARNED') {
        soundEngine.playCoin();
        renderer.handleSimEvent('MONEY_EARNED', ev.x, ev.y, { amount: ev.amount });
      } else if (ev.type === 'COOKING_COMPLETE') {
        soundEngine.playCookReady();
        renderer.handleSimEvent('COOKING_COMPLETE', ev.x, ev.y);
      } else if (ev.type === 'ORDER_SERVED') {
        renderer.handleSimEvent('ORDER_SERVED', ev.x, ev.y);
      } else if (ev.type === 'CUSTOMER_ANGRY') {
        renderer.handleSimEvent('CUSTOMER_ANGRY', ev.x, ev.y);
      } else if (ev.type === 'MILESTONE_COMPLETED') {
        soundEngine.playUpgrade();
        pushToast(`達成目標「${ev.milestone.title}」！獎勵 +$${ev.milestone.reward}`, 'success');
      } else if (ev.type === 'LOW_FUNDS_GRANT') {
        pushToast(`獲得商圈創業補助 +$${ev.amount}！`, 'info');
      } else if (ev.type === 'DAY_ENDED') {
        syncSnapshot();
        saveGame(true);
        openModal('report');
      }
    });

    const syncTimer = window.setInterval(() => {
      if (useGameStore.getState().started) {
        syncSnapshot();
      }
    }, 220);

    const onVisibilityChange = () => {
      const hidden = document.visibilityState === 'hidden';
      renderer.setPausedForBackground(hidden);
      if (hidden && useGameStore.getState().started) {
        saveGame(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(syncTimer);
      unsubEvents();
      renderer.destroy();
      rendererRef.current = null;
    };
  }, [sim, setBuildPreviewTile, selectEntity, setLoadProgress, syncSnapshot, openModal, pushToast, saveGame]);

  // Pause simulation while on title screen
  useEffect(() => {
    sim.speed = started ? useGameStore.getState().snapshot.speed || 1 : 0;
  }, [started, sim]);

  // Sync build preview & selection ring to Pixi renderer
  useEffect(() => {
    rendererRef.current?.setBuildPreview({
      type: build.selectedType,
      gx: build.previewGx,
      gy: build.previewGy,
      removeMode: build.removeMode,
    });
  }, [build]);

  useEffect(() => {
    rendererRef.current?.setSelectedEntity(
      selectedEntity?.kind === 'equipment' ? selectedEntity.id : null,
    );
  }, [selectedEntity]);

  return (
    <main className="relative w-full h-dvh overflow-hidden bg-[#1c100b]">
      <div
        ref={canvasHostRef}
        className="game-canvas-container w-full h-full"
        aria-label="速食店經營遊戲畫布"
      />

      {loadProgress < 1 && <LoadingScreen progress={loadProgress} />}
      {loadProgress >= 1 && <StartOverlay />}

      {started && (
        <>
          <TopHud onResetCamera={() => rendererRef.current?.resetCamera()} />
          <MilestoneTracker />
          <InspectorCard />
          <BuildBar />
          <BottomDock />
        </>
      )}

      {/* Toast Notifications */}
      <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-2xl backdrop-blur-md border text-xs sm:text-sm font-bold shadow-xl ${
              t.tone === 'success'
                ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
                : t.tone === 'warning'
                  ? 'bg-red-950/90 border-red-400/50 text-red-200'
                  : 'bg-[#1c100b]/90 border-amber-400/40 text-amber-200'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>

      <StaffModal />
      <MenuModal />
      <DailyReportModal />
    </main>
  );
}

export default App;
