import {
  ENTRANCE_TILE,
  GRID_COLS,
  GRID_ROWS,
  KITCHEN_MAX_COL,
  getEquipmentCatalog,
} from '../data/catalog';
import type { EquipmentType, PlacedEquipment } from '../types/game';

export interface GridPoint {
  x: number;
  y: number;
}

export function isInsideGrid(x: number, y: number): boolean {
  return x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS;
}

export function isWalkable(
  x: number,
  y: number,
  equipment: PlacedEquipment[],
  ignoreEquipmentId?: string,
): boolean {
  if (!isInsideGrid(x, y)) return false;
  // Row 0 is top wall/decor strip except walkable aisles; allow walking on row 0..8 where no blocking equipment sits
  for (const eq of equipment) {
    if (eq.id === ignoreEquipmentId) continue;
    if (eq.gx === x && eq.gy === y) return false;
  }
  return true;
}

export function findNearestWalkableAdjacent(
  targetX: number,
  targetY: number,
  fromX: number,
  fromY: number,
  equipment: PlacedEquipment[],
  filter?: (x: number, y: number) => boolean,
): GridPoint | null {
  const dirs = [
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
  ];
  let best: GridPoint | null = null;
  let bestDist = Infinity;

  for (const d of dirs) {
    const nx = targetX + d.x;
    const ny = targetY + d.y;
    if (!isWalkable(nx, ny, equipment)) continue;
    if (filter && !filter(nx, ny)) continue;
    const dist = Math.abs(nx - fromX) + Math.abs(ny - fromY);
    if (dist < bestDist) {
      bestDist = dist;
      best = { x: nx, y: ny };
    }
  }
  return best;
}

export function findPath(
  start: GridPoint,
  goal: GridPoint,
  equipment: PlacedEquipment[],
): GridPoint[] {
  const sx = Math.round(start.x);
  const sy = Math.round(start.y);
  const gx = Math.round(goal.x);
  const gy = Math.round(goal.y);

  if (sx === gx && sy === gy) return [];
  if (!isInsideGrid(gx, gy)) return [];

  const key = (x: number, y: number) => `${x},${y}`;
  const openSet = new Set<string>([key(sx, sy)]);
  const cameFrom = new Map<string, GridPoint>();
  const gScore = new Map<string, number>([[key(sx, sy), 0]]);
  const fScore = new Map<string, number>([
    [key(sx, sy), Math.abs(gx - sx) + Math.abs(gy - sy)],
  ]);

  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  while (openSet.size > 0) {
    let currentKey = '';
    let lowestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentKey = k;
      }
    }

    const [cxStr, cyStr] = currentKey.split(',');
    const cx = Number(cxStr);
    const cy = Number(cyStr);

    if (cx === gx && cy === gy) {
      const path: GridPoint[] = [];
      let curr: GridPoint | undefined = { x: gx, y: gy };
      while (curr && !(curr.x === sx && curr.y === sy)) {
        path.unshift(curr);
        curr = cameFrom.get(key(curr.x, curr.y));
      }
      return path;
    }

    openSet.delete(currentKey);

    for (const d of dirs) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (!isInsideGrid(nx, ny)) continue;
      const isGoal = nx === gx && ny === gy;
      if (!isGoal && !isWalkable(nx, ny, equipment)) continue;
      if (isGoal && !isWalkable(nx, ny, equipment)) continue;

      const nk = key(nx, ny);
      const tentativeG = (gScore.get(currentKey) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, { x: cx, y: cy });
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + Math.abs(gx - nx) + Math.abs(gy - ny));
        openSet.add(nk);
      }
    }
  }

  return [];
}

export interface PlacementValidation {
  valid: boolean;
  reason?: string;
}

export function validateEquipmentPlacement(
  type: EquipmentType,
  gx: number,
  gy: number,
  equipment: PlacedEquipment[],
  ignoreEquipmentId?: string,
): PlacementValidation {
  if (!isInsideGrid(gx, gy)) {
    return { valid: false, reason: '超出店面網格範圍' };
  }
  if (gx === ENTRANCE_TILE.x && gy === ENTRANCE_TILE.y) {
    return { valid: false, reason: '不可堵住店門口通道' };
  }
  if (gx === ENTRANCE_TILE.x + 1 && gy === ENTRANCE_TILE.y) {
    return { valid: false, reason: '不可堵住出口通道' };
  }

  const catalog = getEquipmentCatalog(type);
  if (catalog.zone === 'kitchen' && gx > KITCHEN_MAX_COL) {
    return { valid: false, reason: '廚房設備需擺放於左側廚房區' };
  }
  if (catalog.zone === 'dining' && gx <= KITCHEN_MAX_COL) {
    return { valid: false, reason: '前場與用餐設備需擺放於右側大廳區' };
  }

  const occupied = equipment.some(
    (eq) => eq.id !== ignoreEquipmentId && eq.gx === gx && eq.gy === gy,
  );
  if (occupied) {
    return { valid: false, reason: '該格已有其他設備' };
  }

  // Ensure entrance still has at least one walkable neighbor and kitchen remains reachable
  const simulated: PlacedEquipment[] = [
    ...equipment.filter((eq) => eq.id !== ignoreEquipmentId),
    {
      id: '__preview__',
      type,
      gx,
      gy,
      level: 1,
      busyUntilTick: 0,
      assignedStaffId: null,
      dirty: false,
      occupantId: null,
    },
  ];

  const reachTest = findPath(ENTRANCE_TILE, { x: 4, y: 4 }, simulated);
  if (reachTest.length === 0) {
    return { valid: false, reason: '此擺設會阻斷店內主要動線' };
  }

  return { valid: true };
}
