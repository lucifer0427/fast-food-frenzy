import { describe, expect, it } from 'vitest';
import { INITIAL_EQUIPMENT, ENTRANCE_TILE } from '../data/catalog';
import { findPath, validateEquipmentPlacement } from './pathfinding';

describe('pathfinding & placement', () => {
  it('finds a clear path from entrance to kitchen', () => {
    const path = findPath(ENTRANCE_TILE, { x: 3, y: 3 }, INITIAL_EQUIPMENT);
    expect(path.length).toBeGreaterThan(0);
    expect(path[path.length - 1]).toEqual({ x: 3, y: 3 });
  });

  it('rejects kitchen equipment placed in dining area', () => {
    const res = validateEquipmentPlacement('grill', 10, 4, INITIAL_EQUIPMENT);
    expect(res.valid).toBe(false);
  });

  it('rejects dining equipment placed in kitchen area', () => {
    const res = validateEquipmentPlacement('booth', 2, 4, INITIAL_EQUIPMENT);
    expect(res.valid).toBe(false);
  });

  it('rejects placing equipment on entrance tile', () => {
    const res = validateEquipmentPlacement('decor_plant', ENTRANCE_TILE.x, ENTRANCE_TILE.y, INITIAL_EQUIPMENT);
    expect(res.valid).toBe(false);
  });
});
