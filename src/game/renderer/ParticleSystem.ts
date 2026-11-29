import { Container, Graphics, Text, TextStyle } from 'pixi.js';

interface Particle {
  active: boolean;
  graphic: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface FloatingLabel {
  active: boolean;
  text: Text;
  vy: number;
  life: number;
  maxLife: number;
}

const MAX_PARTICLES = 120;
const MAX_LABELS = 24;

export class ParticleSystem {
  readonly container = new Container();
  private particles: Particle[] = [];
  private labels: FloatingLabel[] = [];

  private readonly labelStyle = new TextStyle({
    fontFamily: '"Plus Jakarta Sans", "Noto Sans TC", sans-serif',
    fontSize: 22,
    fontWeight: '800',
    fill: '#fde047',
    stroke: { color: '#451a03', width: 4 },
    dropShadow: {
      alpha: 0.45,
      blur: 4,
      color: '#000000',
      distance: 2,
    },
  });

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const g = new Graphics();
      g.circle(0, 0, 8).fill({ color: 0xffffff });
      g.visible = false;
      this.container.addChild(g);
      this.particles.push({
        active: false,
        graphic: g,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        startScale: 1,
        endScale: 0.2,
      });
    }

    for (let i = 0; i < MAX_LABELS; i++) {
      const t = new Text({ text: '', style: this.labelStyle });
      t.anchor.set(0.5);
      t.visible = false;
      this.container.addChild(t);
      this.labels.push({
        active: false,
        text: t,
        vy: -36,
        life: 0,
        maxLife: 1.1,
      });
    }
  }

  emitSteam(x: number, y: number, color = 0xfff8f0): void {
    const p = this.particles.find((item) => !item.active);
    if (!p) return;
    p.active = true;
    p.graphic.visible = true;
    p.graphic.tint = color;
    p.graphic.position.set(x + (Math.random() - 0.5) * 26, y - 14);
    p.vx = (Math.random() - 0.5) * 16;
    p.vy = -26 - Math.random() * 18;
    p.life = 0;
    p.maxLife = 0.7 + Math.random() * 0.4;
    p.startScale = 0.55;
    p.endScale = 1.45;
  }

  emitCoins(x: number, y: number, count = 7): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles.find((item) => !item.active);
      if (!p) break;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 55 + Math.random() * 65;
      p.active = true;
      p.graphic.visible = true;
      p.graphic.tint = i % 2 === 0 ? 0xfacc15 : 0xfb923c;
      p.graphic.position.set(x, y - 20);
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 0;
      p.maxLife = 0.65 + Math.random() * 0.25;
      p.startScale = 0.85;
      p.endScale = 0.25;
    }
  }

  emitSparkle(x: number, y: number, color = 0x4ade80): void {
    for (let i = 0; i < 6; i++) {
      const p = this.particles.find((item) => !item.active);
      if (!p) break;
      const angle = (Math.PI * 2 * i) / 6;
      p.active = true;
      p.graphic.visible = true;
      p.graphic.tint = color;
      p.graphic.position.set(x, y - 16);
      p.vx = Math.cos(angle) * 48;
      p.vy = Math.sin(angle) * 48 - 14;
      p.life = 0;
      p.maxLife = 0.55;
      p.startScale = 0.75;
      p.endScale = 0.1;
    }
  }

  emitFloatingText(x: number, y: number, message: string, color = '#fde047'): void {
    const l = this.labels.find((item) => !item.active);
    if (!l) return;
    l.active = true;
    l.text.text = message;
    l.text.style.fill = color;
    l.text.position.set(x, y - 34);
    l.text.alpha = 1;
    l.text.scale.set(1);
    l.text.visible = true;
    l.life = 0;
    l.maxLife = 1.15;
    l.vy = -42;
  }

  update(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.graphic.visible = false;
        continue;
      }
      const t = p.life / p.maxLife;
      p.graphic.x += p.vx * dt;
      p.graphic.y += p.vy * dt;
      p.graphic.alpha = (1 - t) * 0.82;
      const scale = p.startScale + (p.endScale - p.startScale) * t;
      p.graphic.scale.set(scale);
    }

    for (const l of this.labels) {
      if (!l.active) continue;
      l.life += dt;
      if (l.life >= l.maxLife) {
        l.active = false;
        l.text.visible = false;
        continue;
      }
      const t = l.life / l.maxLife;
      l.text.y += l.vy * dt;
      l.text.alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    }
  }
}
