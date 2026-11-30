import {
  Application,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
  TextStyle,
  type Texture,
} from 'pixi.js';
import { assetUrl } from '../../utils/assets';
import {
  EQUIPMENT_CATALOG,
  GRID_COLS,
  GRID_ROWS,
  INITIAL_MENU,
  TILE_SIZE,
} from '../data/catalog';
import { validateEquipmentPlacement } from '../engine/pathfinding';
import type { GameSimulation } from '../engine/simulation';
import type { EquipmentType } from '../types/game';
import { DayNightLighting } from './DayNightLighting';
import { ParticleSystem } from './ParticleSystem';

const WORLD_W = GRID_COLS * TILE_SIZE; // 1536
const WORLD_H = GRID_ROWS * TILE_SIZE; // 864

export interface BuildPreviewState {
  type: EquipmentType | null;
  gx: number | null;
  gy: number | null;
  removeMode: boolean;
}

export interface RendererCallbacks {
  onGridTap: (gx: number, gy: number) => void;
  onSelectEntity: (selection: { kind: 'equipment' | 'staff' | 'customer'; id: string } | null) => void;
  onLoadProgress: (progress: number) => void;
}

interface EntitySpriteNode {
  root: Container;
  sprite: Sprite;
  badge: Graphics;
  levelText: Text;
  progressBg: Graphics;
  progressFill: Graphics;
  bubbleBg?: Graphics;
  foodIcon?: Sprite;
  dirtyBadge?: Graphics;
}

export class DinerRenderer {
  private app: Application | null = null;
  private host: HTMLElement;
  private sim: GameSimulation;
  private callbacks: RendererCallbacks;

  private worldContainer = new Container();
  private bgLayer = new Container();
  private gridLayer = new Container();
  private entityLayer = new Container();
  private lighting = new DayNightLighting();
  private particles = new ParticleSystem();

  private textures = new Map<string, Texture>();
  private entityNodes = new Map<string, EntitySpriteNode>();
  private gridOverlayGraphics = new Graphics();
  private selectionRing = new Graphics();

  private destroyed = false;
  private resizeObserver: ResizeObserver | null = null;
  private buildPreview: BuildPreviewState = { type: null, gx: null, gy: null, removeMode: false };
  private selectedId: string | null = null;

  // Tablet touch camera state (single-finger pan, two-finger pinch zoom)
  private userZoom = 1.0;
  private panX = 0;
  private panY = 0;
  private baseScale = 1.0;
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist: number | null = null;
  private pointerDownPos: { x: number; y: number } | null = null;
  private isPanning = false;
  private steamTimer = 0;

  private readonly badgeTextStyle = new TextStyle({
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontSize: 13,
    fontWeight: '800',
    fill: '#fff8f0',
  });

  constructor(host: HTMLElement, sim: GameSimulation, callbacks: RendererCallbacks) {
    this.host = host;
    this.sim = sim;
    this.callbacks = callbacks;
  }

  async init(): Promise<void> {
    const app = new Application();
    await app.init({
      resizeTo: this.host,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      antialias: true,
      backgroundColor: 0xfff7ed,
      powerPreference: 'high-performance',
    });

    if (this.destroyed) {
      app.destroy(true, { children: true });
      return;
    }

    this.app = app;
    this.host.appendChild(app.canvas);

    await this.preloadAllTextures();
    if (this.destroyed) return;

    // Build 5-layer scene graph
    const floorTex = this.textures.get('bg/diner_floor.webp');
    if (floorTex) {
      const bg = new Sprite(floorTex);
      bg.width = WORLD_W;
      bg.height = WORLD_H;
      this.bgLayer.addChild(bg);
    }

    this.entityLayer.sortableChildren = true;
    this.gridLayer.addChild(this.gridOverlayGraphics);
    this.gridLayer.addChild(this.selectionRing);

    this.worldContainer.addChild(this.bgLayer);
    this.worldContainer.addChild(this.gridLayer);
    this.worldContainer.addChild(this.entityLayer);
    this.worldContainer.addChild(this.particles.container);
    this.worldContainer.addChild(this.lighting.container);
    app.stage.addChild(this.worldContainer);

    this.fitCamera();
    this.bindInputEvents(app.canvas);

    this.resizeObserver = new ResizeObserver(() => {
      if (!this.destroyed) this.fitCamera();
    });
    this.resizeObserver.observe(this.host);

    app.ticker.add((ticker) => {
      if (this.destroyed) return;
      const dt = ticker.deltaMS / 1000;
      this.sim.step(dt);
      this.syncScene(dt, ticker.lastTime);
      this.particles.update(dt);
      this.lighting.update(this.sim.minuteOfDay);
    });
  }

  private async preloadAllTextures(): Promise<void> {
    const keys = [
      'bg/diner_floor.webp',
      ...EQUIPMENT_CATALOG.map((e) => e.assetKey),
      ...INITIAL_MENU.map((m) => m.assetKey),
      'characters/staff_chef.webp',
      'characters/staff_cashier.webp',
      'characters/staff_server.webp',
      'characters/cust_office.webp',
      'characters/cust_student.webp',
      'characters/cust_vip.webp',
    ];

    let loaded = 0;
    for (const key of keys) {
      if (this.destroyed) return;
      const tex = await Assets.load<Texture>(assetUrl(`assets/${key}`));
      this.textures.set(key, tex);
      loaded += 1;
      this.callbacks.onLoadProgress(loaded / keys.length);
    }
  }

  setBuildPreview(preview: BuildPreviewState): void {
    this.buildPreview = preview;
    this.redrawGridOverlay();
  }

  setSelectedEntity(id: string | null): void {
    this.selectedId = id;
    this.redrawGridOverlay();
  }

  resetCamera(): void {
    this.userZoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.applyCameraTransform();
  }

  setPausedForBackground(paused: boolean): void {
    if (!this.app) return;
    if (paused) {
      this.app.ticker.stop();
    } else {
      this.app.ticker.start();
    }
  }

  // Triggered by simulation events
  handleSimEvent(type: string, x: number, y: number, extra?: { amount?: number; color?: string }): void {
    const px = (x + 0.5) * TILE_SIZE;
    const py = (y + 0.5) * TILE_SIZE;
    if (type === 'MONEY_EARNED') {
      this.particles.emitCoins(px, py, 8);
      if (extra?.amount) {
        this.particles.emitFloatingText(px, py - 10, `+$${extra.amount}`, '#fde047');
      }
    } else if (type === 'COOKING_COMPLETE') {
      this.particles.emitSparkle(px, py, 0x4ade80);
    } else if (type === 'ORDER_SERVED') {
      this.particles.emitSparkle(px, py, 0xf472b6);
    } else if (type === 'CUSTOMER_ANGRY') {
      this.particles.emitSteam(px, py, 0xef4444);
      this.particles.emitFloatingText(px, py - 10, '等太久了!', '#fca5a5');
    }
  }

  private fitCamera(): void {
    if (!this.app) return;
    const vw = this.host.clientWidth || window.innerWidth;
    const vh = this.host.clientHeight || window.innerHeight;
    this.baseScale = Math.max(vw / WORLD_W, vh / WORLD_H);
    this.applyCameraTransform();
  }

  private applyCameraTransform(): void {
    if (!this.app) return;
    const vw = this.host.clientWidth || window.innerWidth;
    const vh = this.host.clientHeight || window.innerHeight;
    const totalScale = this.baseScale * this.userZoom;
    const maxPanX = Math.max(120, Math.abs(WORLD_W * totalScale - vw) * 0.5 + 140);
    const maxPanY = Math.max(120, Math.abs(WORLD_H * totalScale - vh) * 0.5 + 140);
    this.panX = Math.max(-maxPanX, Math.min(maxPanX, this.panX));
    this.panY = Math.max(-maxPanY, Math.min(maxPanY, this.panY));

    this.worldContainer.scale.set(totalScale);
    this.worldContainer.position.set(
      (vw - WORLD_W * totalScale) * 0.5 + this.panX,
      (vh - WORLD_H * totalScale) * 0.5 + this.panY,
    );
  }

  private screenToGrid(clientX: number, clientY: number): { gx: number; gy: number } | null {
    if (!this.app) return null;
    const rect = this.app.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const totalScale = this.baseScale * this.userZoom;
    const wx = (sx - this.worldContainer.x) / totalScale;
    const wy = (sy - this.worldContainer.y) / totalScale;
    const gx = Math.floor(wx / TILE_SIZE);
    const gy = Math.floor(wy / TILE_SIZE);
    if (gx < 0 || gx >= GRID_COLS || gy < 0 || gy >= GRID_ROWS) return null;
    return { gx, gy };
  }

  private bindInputEvents(canvas: HTMLCanvasElement): void {
    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 1) {
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
        this.isPanning = false;
      } else if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.isPanning = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const prev = this.activePointers.get(e.pointerId);
      if (!prev) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist && dist > 10) {
          const factor = dist / this.lastPinchDist;
          this.userZoom = Math.max(0.6, Math.min(2.6, this.userZoom * factor));
          this.applyCameraTransform();
        }
        this.lastPinchDist = dist;
        this.isPanning = true;
      } else if (this.activePointers.size === 1 && this.pointerDownPos) {
        const moved = Math.hypot(
          e.clientX - this.pointerDownPos.x,
          e.clientY - this.pointerDownPos.y,
        );
        if (moved > 10) {
          this.isPanning = true;
          this.panX += e.clientX - prev.x;
          this.panY += e.clientY - prev.y;
          this.applyCameraTransform();
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasTap =
        !this.isPanning &&
        this.activePointers.size === 1 &&
        this.pointerDownPos &&
        Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) <= 12;

      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.lastPinchDist = null;
      }
      if (this.activePointers.size === 0) {
        this.pointerDownPos = null;
        this.isPanning = false;
      }

      if (wasTap) {
        this.handleTap(e.clientX, e.clientY);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.08 : 0.92;
      this.userZoom = Math.max(0.6, Math.min(2.6, this.userZoom * factor));
      this.applyCameraTransform();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
  }

  private handleTap(clientX: number, clientY: number): void {
    const cell = this.screenToGrid(clientX, clientY);
    if (!cell) return;

    if (this.buildPreview.type || this.buildPreview.removeMode) {
      this.callbacks.onGridTap(cell.gx, cell.gy);
      return;
    }

    // Check equipment at tapped tile
    const eq = this.sim.equipment.find((e) => e.gx === cell.gx && e.gy === cell.gy);
    if (eq) {
      this.callbacks.onSelectEntity({ kind: 'equipment', id: eq.id });
      return;
    }

    // Check nearby staff or customer
    const staff = this.sim.staff.find(
      (s) => Math.hypot(s.x - cell.gx, s.y - cell.gy) < 0.8,
    );
    if (staff) {
      this.callbacks.onSelectEntity({ kind: 'staff', id: staff.id });
      return;
    }

    const cust = this.sim.customers.find(
      (c) => Math.hypot(c.x - cell.gx, c.y - cell.gy) < 0.8,
    );
    if (cust) {
      this.callbacks.onSelectEntity({ kind: 'customer', id: cust.id });
      return;
    }

    this.callbacks.onSelectEntity(null);
  }

  private redrawGridOverlay(): void {
    const g = this.gridOverlayGraphics;
    g.clear();
    this.selectionRing.clear();

    if (this.selectedId) {
      const eq = this.sim.equipment.find((e) => e.id === this.selectedId);
      if (eq) {
        this.selectionRing
          .roundRect(eq.gx * TILE_SIZE + 4, eq.gy * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8, 14)
          .stroke({ color: 0xfbbf24, width: 4, alpha: 0.95 });
      }
    }

    if (!this.buildPreview.type && !this.buildPreview.removeMode) return;

    // Draw subtle grid lines
    for (let c = 0; c <= GRID_COLS; c++) {
      g.moveTo(c * TILE_SIZE, 0)
        .lineTo(c * TILE_SIZE, WORLD_H)
        .stroke({ color: 0xfff8f0, width: 1, alpha: 0.14 });
    }
    for (let r = 0; r <= GRID_ROWS; r++) {
      g.moveTo(0, r * TILE_SIZE)
        .lineTo(WORLD_W, r * TILE_SIZE)
        .stroke({ color: 0xfff8f0, width: 1, alpha: 0.14 });
    }

    if (this.buildPreview.gx !== null && this.buildPreview.gy !== null) {
      const { gx, gy, type, removeMode } = this.buildPreview;
      if (removeMode) {
        const hasEq = this.sim.equipment.some((e) => e.gx === gx && e.gy === gy);
        g.roundRect(gx * TILE_SIZE + 4, gy * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8, 12)
          .fill({ color: hasEq ? 0xef4444 : 0x64748b, alpha: 0.38 })
          .stroke({ color: hasEq ? 0xfca5a5 : 0x94a3b8, width: 3 });
      } else if (type) {
        const check = validateEquipmentPlacement(type, gx, gy, this.sim.equipment);
        g.roundRect(gx * TILE_SIZE + 4, gy * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8, 12)
          .fill({ color: check.valid ? 0x22c55e : 0xef4444, alpha: 0.36 })
          .stroke({ color: check.valid ? 0x86efac : 0xfca5a5, width: 3 });
      }
    }
  }

  private getOrCreateNode(id: string, textureKey: string, sizePx: number): EntitySpriteNode {
    let node = this.entityNodes.get(id);
    if (node) return node;

    const root = new Container();
    const tex = this.textures.get(textureKey);
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5, 0.82);
    sprite.width = sizePx;
    sprite.height = sizePx;

    const badge = new Graphics();
    const levelText = new Text({ text: '', style: this.badgeTextStyle });
    levelText.anchor.set(0.5);

    const progressBg = new Graphics();
    const progressFill = new Graphics();
    progressBg.visible = false;
    progressFill.visible = false;

    const bubbleBg = new Graphics();
    bubbleBg
      .roundRect(-22, -sizePx * 0.96 - 22, 44, 40, 12)
      .fill({ color: 0xfff8f0, alpha: 0.96 })
      .stroke({ color: 0xd97706, width: 2.5 });
    bubbleBg.visible = false;

    const foodIcon = new Sprite();
    foodIcon.anchor.set(0.5);
    foodIcon.width = 28;
    foodIcon.height = 28;
    foodIcon.position.set(0, -sizePx * 0.96 - 2);
    foodIcon.visible = false;

    const dirtyBadge = new Graphics();
    dirtyBadge.circle(24, -sizePx * 0.55, 10).fill({ color: 0x92400e }).stroke({ color: 0xfde68a, width: 2 });
    dirtyBadge.visible = false;

    root.addChild(sprite, badge, levelText, progressBg, progressFill, bubbleBg, foodIcon, dirtyBadge);
    this.entityLayer.addChild(root);

    node = { root, sprite, badge, levelText, progressBg, progressFill, bubbleBg, foodIcon, dirtyBadge };
    this.entityNodes.set(id, node);
    return node;
  }

  private syncScene(dt: number, timeMs: number): void {
    const aliveIds = new Set<string>();

    // Steam particles on active cooking stations
    this.steamTimer += dt;
    const emitSteamNow = this.steamTimer >= 0.45;
    if (emitSteamNow) this.steamTimer = 0;

    // 1. Equipment
    for (const eq of this.sim.equipment) {
      aliveIds.add(eq.id);
      const cat = EQUIPMENT_CATALOG.find((c) => c.type === eq.type)!;
      const node = this.getOrCreateNode(eq.id, cat.assetKey, TILE_SIZE * 1.18);
      const px = (eq.gx + 0.5) * TILE_SIZE;
      const py = (eq.gy + 0.85) * TILE_SIZE;
      node.root.position.set(px, py);
      node.root.zIndex = py;

      node.badge.clear();
      if (eq.level > 1) {
        node.badge.roundRect(-18, -TILE_SIZE * 0.88, 36, 20, 10).fill({ color: 0xd97706 });
        node.levelText.text = `Lv${eq.level}`;
        node.levelText.position.set(0, -TILE_SIZE * 0.88 + 10);
        node.levelText.visible = true;
      } else {
        node.levelText.visible = false;
      }

      if (node.dirtyBadge) {
        node.dirtyBadge.visible = eq.dirty;
      }

      const activeOrder = this.sim.orders.find(
        (o) => o.status === 'cooking' && o.cookStationId === eq.id,
      );
      if (activeOrder) {
        node.progressBg.clear();
        node.progressBg.roundRect(-28, -TILE_SIZE * 0.96, 56, 8, 4).fill({ color: 0x0f172a, alpha: 0.85 });
        node.progressBg.visible = true;
        node.progressFill.clear();
        node.progressFill
          .roundRect(-26, -TILE_SIZE * 0.96 + 2, 52 * Math.min(1, activeOrder.cookProgress), 4, 2)
          .fill({ color: 0x4ade80 });
        node.progressFill.visible = true;
        if (emitSteamNow) {
          this.particles.emitSteam(px, py - 42, 0xfff8f0);
        }
      } else {
        node.progressBg.visible = false;
        node.progressFill.visible = false;
      }
    }

    // 2. Staff
    for (const s of this.sim.staff) {
      aliveIds.add(s.id);
      const node = this.getOrCreateNode(s.id, s.assetKey, TILE_SIZE * 1.02);
      const px = (s.x + 0.5) * TILE_SIZE;
      const py = (s.y + 0.82) * TILE_SIZE;
      const bounce =
        s.state === 'walking' ? Math.abs(Math.sin(timeMs * 0.012)) * 6 : Math.sin(timeMs * 0.004) * 1.5;
      node.root.position.set(px, py - bounce);
      node.root.zIndex = py + 1;
      node.levelText.visible = false;
      node.badge.clear();
      node.progressBg.visible = false;
      node.progressFill.visible = false;
    }

    // 3. Customers
    for (const c of this.sim.customers) {
      aliveIds.add(c.id);
      const node = this.getOrCreateNode(c.id, c.assetKey, TILE_SIZE * 1.0);
      const px = (c.x + 0.5) * TILE_SIZE;
      const py = (c.y + 0.82) * TILE_SIZE;
      const isMoving = c.state === 'entering' || c.state === 'seating' || c.state === 'leaving';
      const bounce = isMoving ? Math.abs(Math.sin(timeMs * 0.011)) * 5 : 0;
      node.root.position.set(px, py - bounce);
      if (c.state === 'eating' && c.boothId) {
        const booth = this.sim.equipment.find((e) => e.id === c.boothId);
        node.root.zIndex = booth ? (booth.gy + 0.88) * TILE_SIZE : py + 2;
      } else {
        node.root.zIndex = py + 2;
      }
      node.levelText.visible = false;

      // Show desired food bubble while waiting
      if (node.foodIcon && node.bubbleBg) {
        if (c.state === 'queuing' || c.state === 'waiting_food') {
          const item = this.sim.menu.find((m) => m.id === c.desiredItemId);
          if (item) {
            const fTex = this.textures.get(item.assetKey);
            if (fTex) node.foodIcon.texture = fTex;
            node.foodIcon.visible = true;
            node.bubbleBg.visible = true;
          }
          // Patience bar
          const ratio = Math.max(0, c.patience / c.maxPatience);
          node.progressBg.clear();
          node.progressBg.roundRect(-22, -TILE_SIZE * 0.76, 44, 6, 3).fill({ color: 0x0f172a, alpha: 0.8 });
          node.progressBg.visible = true;
          node.progressFill.clear();
          node.progressFill
            .roundRect(-20, -TILE_SIZE * 0.76 + 1, 40 * ratio, 4, 2)
            .fill({ color: ratio > 0.45 ? 0x4ade80 : ratio > 0.2 ? 0xfacc15 : 0xef4444 });
          node.progressFill.visible = true;
        } else {
          node.foodIcon.visible = false;
          node.bubbleBg.visible = false;
          node.progressBg.visible = false;
          node.progressFill.visible = false;
        }
      }
    }

    // Cleanup despawned entities
    for (const [id, node] of this.entityNodes.entries()) {
      if (!aliveIds.has(id)) {
        this.entityLayer.removeChild(node.root);
        node.root.destroy({ children: true });
        this.entityNodes.delete(id);
      }
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
    this.entityNodes.clear();
  }
}
