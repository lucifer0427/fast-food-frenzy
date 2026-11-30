import { describe, expect, it } from 'vitest';
import { GameSimulation } from './simulation';

describe('GameSimulation', () => {
  it('runs a full day from 08:00 to closing and serves customers without deadlock', () => {
    const sim = new GameSimulation();
    let dayEnded = false;
    sim.onEvent((ev) => {
      if (ev.type === 'DAY_ENDED') dayEnded = true;
    });

    // Simulate ~160 seconds at 1x speed in 0.1s steps
    for (let i = 0; i < 1600; i++) {
      sim.step(0.1);
      if (dayEnded) break;
    }

    expect(dayEnded).toBe(true);
    expect(sim.todayServed).toBeGreaterThan(0);
    expect(sim.todayRevenue).toBeGreaterThan(0);
    expect(sim.reports.length).toBe(1);
  });

  it('exports and restores save data cleanly', () => {
    const sim = new GameSimulation();
    sim.placeEquipment('drink_machine', 2, 7);
    const save = sim.exportSaveData();

    const restored = new GameSimulation(save);
    expect(restored.equipment.length).toBe(save.equipment.length);
    expect(restored.money).toBe(save.money);
  });

  it('spawns and keeps cashiers outside the kitchen', () => {
    const sim = new GameSimulation();
    const cashierCandidate = {
      candidateId: 'test_cashier',
      name: '測試收銀',
      role: 'cashier' as const,
      speed: 1.2,
      skill: 1.2,
      stamina: 1.1,
      dailyWage: 150,
      hireCost: 200,
      bio: 'test',
      assetKey: 'characters/staff_cashier.webp',
    };
    const res = sim.hireStaff(cashierCandidate);
    expect(res.ok).toBe(true);
    for (const s of sim.staff.filter((m) => m.role === 'cashier')) {
      expect(s.x).toBeGreaterThan(9);
    }
  });

  it('seats customers on the booth when eating', () => {
    const sim = new GameSimulation();
    let sawSeated = false;
    for (let i = 0; i < 800; i++) {
      sim.step(0.1);
      for (const c of sim.customers) {
        if (c.state === 'eating' && c.boothId) {
          const booth = sim.equipment.find((e) => e.id === c.boothId);
          if (booth && Math.abs(c.x - booth.gx) < 0.5 && Math.abs(c.y - booth.gy) < 0.5) {
            sawSeated = true;
          }
        }
      }
      if (sawSeated) break;
    }
    expect(sawSeated).toBe(true);
  });

  it('assigns distinct queue tiles so customers do not overlap at the counter', () => {
    const sim = new GameSimulation();
    // Run long enough for multiple customers to spawn and queue
    for (let i = 0; i < 200; i++) {
      sim.step(0.1);
    }
    const queuingTargets = sim.customers
      .filter((c) => c.queueTargetTile && (c.state === 'entering' || c.state === 'queuing' || c.state === 'waiting_food'))
      .map((c) => `${c.queueTargetTile!.x},${c.queueTargetTile!.y}`);
    const unique = new Set(queuingTargets);
    expect(unique.size).toBe(queuingTargets.length);
  });

  it('safely cleans up orders and staff when removing active equipment', () => {
    const sim = new GameSimulation();
    // Run until at least one order is cooking
    for (let i = 0; i < 300; i++) {
      sim.step(0.1);
      if (sim.orders.some((o) => o.status === 'cooking')) break;
    }
    const cookingOrder = sim.orders.find((o) => o.status === 'cooking');
    if (cookingOrder?.cookStationId) {
      const res = sim.removeEquipment(cookingOrder.cookStationId);
      expect(res.ok).toBe(true);
      expect(cookingOrder.status).toBe('pending_cook');
      expect(cookingOrder.cookStationId).toBeNull();
    }
  });
});
