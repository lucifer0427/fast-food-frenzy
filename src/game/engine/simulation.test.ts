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
});
