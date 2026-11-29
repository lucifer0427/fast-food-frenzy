import { create } from 'zustand';
import { soundEngine } from '../game/audio/SoundEngine';
import { GameSimulation } from '../game/engine/simulation';
import type {
  DailyReport,
  EquipmentType,
  GameSpeed,
  MenuItem,
  MilestoneQuest,
  PlacedEquipment,
  SaveDataV1,
  StaffCandidate,
  StaffMember,
} from '../game/types/game';

const SAVE_KEY = 'fast_food_frenzy_save_v1';

function loadSavedGame(): SaveDataV1 | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<SaveDataV1>;
    if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.equipment)) {
      return parsed as SaveDataV1;
    }
  } catch {
    // Corrupted save gracefully ignored
  }
  return undefined;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export interface SelectionTarget {
  kind: 'equipment' | 'staff' | 'customer';
  id: string;
}

interface GameSnapshot {
  day: number;
  minuteOfDay: number;
  speed: GameSpeed;
  money: number;
  stars: number;
  totalServed: number;
  todayServed: number;
  todayRevenue: number;
  isRushHour: boolean;
  equipment: PlacedEquipment[];
  menu: MenuItem[];
  staff: StaffMember[];
  milestones: MilestoneQuest[];
  reports: DailyReport[];
}

interface BuildState {
  panelOpen: boolean;
  selectedType: EquipmentType | null;
  removeMode: boolean;
  previewGx: number | null;
  previewGy: number | null;
}

interface GameStoreState {
  sim: GameSimulation;
  hasSave: boolean;
  started: boolean;
  loadProgress: number;
  muted: boolean;
  activeModal: 'none' | 'staff' | 'menu' | 'report';
  selectedEntity: SelectionTarget | null;
  build: BuildState;
  toasts: ToastMessage[];
  snapshot: GameSnapshot;

  syncSnapshot: () => void;
  setLoadProgress: (p: number) => void;
  startGame: (continueSaved: boolean) => void;
  setSpeed: (speed: GameSpeed) => void;
  toggleMute: () => void;
  openModal: (modal: 'none' | 'staff' | 'menu' | 'report') => void;
  selectEntity: (target: SelectionTarget | null) => void;

  // Build actions (tablet two-step confirm)
  toggleBuildPanel: () => void;
  chooseBuildType: (type: EquipmentType | null) => void;
  toggleRemoveMode: () => void;
  setBuildPreviewTile: (gx: number, gy: number) => void;
  confirmBuildAction: () => void;
  cancelBuildPreview: () => void;

  // Management actions
  upgradeSelectedEquipment: (id: string) => void;
  removeSelectedEquipment: (id: string) => void;
  hireStaff: (candidate: StaffCandidate) => void;
  fireStaff: (id: string) => void;
  setMenuPrice: (itemId: string, price: number) => void;
  unlockMenuItem: (itemId: string) => void;
  upgradeMenuQuality: (itemId: string) => void;
  nextDay: () => void;
  saveGame: (silent?: boolean) => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
}

function makeSnapshot(sim: GameSimulation): GameSnapshot {
  return {
    day: sim.day,
    minuteOfDay: sim.minuteOfDay,
    speed: sim.speed,
    money: Math.round(sim.money),
    stars: sim.stars,
    totalServed: sim.totalServed,
    todayServed: sim.todayServed,
    todayRevenue: Math.round(sim.todayRevenue),
    isRushHour: sim.isRushHour(),
    equipment: sim.equipment.map((e) => ({ ...e })),
    menu: sim.menu.map((m) => ({ ...m })),
    staff: sim.staff.map((s) => ({ ...s })),
    milestones: sim.milestones.map((m) => ({ ...m })),
    reports: sim.reports.map((r) => ({ ...r })),
  };
}

const initialSave = loadSavedGame();
const initialSim = new GameSimulation(initialSave);
let toastCounter = 1;

export const useGameStore = create<GameStoreState>((set, get) => ({
  sim: initialSim,
  hasSave: Boolean(initialSave),
  started: false,
  loadProgress: 0,
  muted: false,
  activeModal: 'none',
  selectedEntity: null,
  build: {
    panelOpen: false,
    selectedType: null,
    removeMode: false,
    previewGx: null,
    previewGy: null,
  },
  toasts: [],
  snapshot: makeSnapshot(initialSim),

  syncSnapshot: () => {
    const { sim } = get();
    set({ snapshot: makeSnapshot(sim) });
  },

  setLoadProgress: (p) => set({ loadProgress: p }),

  startGame: (continueSaved) => {
    soundEngine.unlock();
    const { sim } = get();
    if (!continueSaved) {
      sim.resetNewGame();
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(SAVE_KEY);
      }
    }
    set({
      started: true,
      hasSave: continueSaved,
      snapshot: makeSnapshot(sim),
      activeModal: 'none',
    });
  },

  setSpeed: (speed) => {
    soundEngine.unlock();
    const { sim } = get();
    sim.speed = speed;
    set({ snapshot: makeSnapshot(sim) });
  },

  toggleMute: () => {
    const next = !get().muted;
    soundEngine.setMuted(next);
    if (!next) soundEngine.unlock();
    set({ muted: next });
  },

  openModal: (modal) => {
    soundEngine.unlock();
    set({ activeModal: modal });
  },

  selectEntity: (target) => set({ selectedEntity: target }),

  toggleBuildPanel: () => {
    const { build } = get();
    set({
      selectedEntity: null,
      build: {
        panelOpen: !build.panelOpen,
        selectedType: null,
        removeMode: false,
        previewGx: null,
        previewGy: null,
      },
    });
  },

  chooseBuildType: (type) => {
    set((s) => ({
      selectedEntity: null,
      build: {
        ...s.build,
        panelOpen: true,
        selectedType: type,
        removeMode: false,
        previewGx: null,
        previewGy: null,
      },
    }));
  },

  toggleRemoveMode: () => {
    set((s) => ({
      selectedEntity: null,
      build: {
        ...s.build,
        panelOpen: true,
        selectedType: null,
        removeMode: !s.build.removeMode,
        previewGx: null,
        previewGy: null,
      },
    }));
  },

  setBuildPreviewTile: (gx, gy) => {
    set((s) => ({
      build: { ...s.build, previewGx: gx, previewGy: gy },
    }));
  },

  confirmBuildAction: () => {
    const { sim, build, pushToast, saveGame } = get();
    if (build.previewGx === null || build.previewGy === null) return;

    if (build.removeMode) {
      const target = sim.equipment.find(
        (e) => e.gx === build.previewGx && e.gy === build.previewGy,
      );
      if (!target) {
        soundEngine.playError();
        pushToast('該位置沒有可拆除的設備', 'warning');
        return;
      }
      const res = sim.removeEquipment(target.id);
      if (!res.ok) {
        soundEngine.playError();
        pushToast(res.reason ?? '無法拆除', 'warning');
        return;
      }
      soundEngine.playCoin();
      pushToast('已拆除設備並回收 60% 資金', 'info');
    } else if (build.selectedType) {
      const res = sim.placeEquipment(build.selectedType, build.previewGx, build.previewGy);
      if (!res.ok) {
        soundEngine.playError();
        pushToast(res.reason ?? '無法擺放於此處', 'warning');
        return;
      }
      soundEngine.playPlace();
    }

    set((s) => ({
      snapshot: makeSnapshot(sim),
      build: { ...s.build, previewGx: null, previewGy: null },
    }));
    saveGame(true);
  },

  cancelBuildPreview: () => {
    set((s) => ({
      build: { ...s.build, previewGx: null, previewGy: null },
    }));
  },

  upgradeSelectedEquipment: (id) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.upgradeEquipment(id);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '無法升級', 'warning');
      return;
    }
    soundEngine.playUpgrade();
    pushToast('設備升級成功！效率與品質提升', 'success');
    set({ snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  removeSelectedEquipment: (id) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.removeEquipment(id);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '無法拆除', 'warning');
      return;
    }
    soundEngine.playCoin();
    pushToast('已拆除設備並回收 60% 資金', 'info');
    set({ selectedEntity: null, snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  hireStaff: (candidate) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.hireStaff(candidate);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '招募失敗', 'warning');
      return;
    }
    soundEngine.playUpgrade();
    pushToast(`已招募 ${candidate.name} 加入團隊！`, 'success');
    set({ snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  fireStaff: (id) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.fireStaff(id);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '無法解僱', 'warning');
      return;
    }
    pushToast('已調整員工編制', 'info');
    set({ snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  setMenuPrice: (itemId, price) => {
    const { sim } = get();
    sim.setMenuPrice(itemId, price);
    set({ snapshot: makeSnapshot(sim) });
  },

  unlockMenuItem: (itemId) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.unlockMenuItem(itemId);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '解鎖失敗', 'warning');
      return;
    }
    soundEngine.playUpgrade();
    pushToast('新餐點已加入菜單！', 'success');
    set({ snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  upgradeMenuQuality: (itemId) => {
    const { sim, pushToast, saveGame } = get();
    const res = sim.upgradeMenuQuality(itemId);
    if (!res.ok) {
      soundEngine.playError();
      pushToast(res.reason ?? '升級失敗', 'warning');
      return;
    }
    soundEngine.playUpgrade();
    pushToast('餐點配方品質已升級！', 'success');
    set({ snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  nextDay: () => {
    const { sim, saveGame } = get();
    sim.startNextDay();
    soundEngine.playPlace();
    set({ activeModal: 'none', snapshot: makeSnapshot(sim) });
    saveGame(true);
  },

  saveGame: (silent = false) => {
    if (typeof window === 'undefined') return;
    try {
      const data = get().sim.exportSaveData();
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      set({ hasSave: true });
      if (!silent) {
        soundEngine.playCoin();
        get().pushToast('遊戲進度已儲存', 'success');
      }
    } catch {
      if (!silent) get().pushToast('存檔空間不足', 'warning');
    }
  },

  pushToast: (text, tone = 'info') => {
    const id = toastCounter++;
    set((s) => ({
      toasts: [...s.toasts.slice(-3), { id, text, tone }],
    }));
    setTimeout(() => {
      set((s) => ({
        toasts: s.toasts.filter((t) => t.id !== id),
      }));
    }, 3200);
  },
}));
