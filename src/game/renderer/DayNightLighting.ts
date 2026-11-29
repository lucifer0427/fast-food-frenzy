import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { GRID_COLS, GRID_ROWS, TILE_SIZE } from '../data/catalog';

const WORLD_W = GRID_COLS * TILE_SIZE;
const WORLD_H = GRID_ROWS * TILE_SIZE;

function createSoftGlowTexture(): Texture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255, 196, 108, 0.24)');
  grad.addColorStop(0.4, 'rgba(255, 174, 72, 0.09)');
  grad.addColorStop(0.75, 'rgba(255, 160, 60, 0.02)');
  grad.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

export class DayNightLighting {
  readonly container = new Container();
  private ambientOverlay = new Graphics();
  private warmGlowContainer = new Container();

  constructor() {
    this.ambientOverlay.rect(0, 0, WORLD_W, WORLD_H).fill({ color: 0xffffff });
    this.ambientOverlay.alpha = 0;

    const glowTex = createSoftGlowTexture();
    const spots = [
      { x: 1350, y: 720, size: 1100 },
      { x: 2200, y: 680, size: 1100 },
      { x: 1450, y: 1580, size: 1100 },
      { x: 2300, y: 1620, size: 1100 },
      { x: 480, y: 1150, size: 960 },
    ];
    for (const s of spots) {
      const sp = new Sprite(glowTex);
      sp.anchor.set(0.5);
      sp.position.set(s.x, s.y);
      sp.width = s.size;
      sp.height = s.size;
      sp.blendMode = 'add';
      this.warmGlowContainer.addChild(sp);
    }
    this.warmGlowContainer.alpha = 0.25;

    this.container.addChild(this.ambientOverlay);
    this.container.addChild(this.warmGlowContainer);
  }

  update(minuteOfDay: number): void {
    const hour = minuteOfDay / 60;

    if (hour < 10.5) {
      const t = Math.max(0, (10.5 - hour) / 2.5);
      this.ambientOverlay.tint = 0xffedd5;
      this.ambientOverlay.alpha = 0.08 * t;
      this.warmGlowContainer.alpha = 0.3;
    } else if (hour < 16.5) {
      this.ambientOverlay.alpha = 0;
      this.warmGlowContainer.alpha = 0.18;
    } else if (hour < 19.5) {
      const t = (hour - 16.5) / 3.0;
      this.ambientOverlay.tint = 0xfb923c;
      this.ambientOverlay.alpha = 0.13 * t;
      this.warmGlowContainer.alpha = 0.3 + 0.45 * t;
    } else {
      const t = Math.min(1, (hour - 19.5) / 2.0);
      this.ambientOverlay.tint = 0x1e1b4b;
      this.ambientOverlay.alpha = 0.16 + 0.14 * t;
      this.warmGlowContainer.alpha = 0.78 + 0.22 * t;
    }
  }
}
