import {
  DAY_END_MINUTE,
  DAY_START_MINUTE,
  ENTRANCE_TILE,
  EXIT_TILE,
  GAME_MINUTES_PER_REAL_SEC,
  INITIAL_EQUIPMENT,
  INITIAL_MENU,
  INITIAL_MILESTONES,
  KITCHEN_MAX_COL,
  createStarterStaff,
  getEquipmentCatalog,
} from '../data/catalog';
import type {
  CustomerAgent,
  CustomerType,
  DailyReport,
  EquipmentType,
  GameSpeed,
  MenuItem,
  MilestoneQuest,
  OrderTicket,
  PlacedEquipment,
  SaveDataV1,
  SimEvent,
  StaffCandidate,
  StaffMember,
} from '../types/game';
import {
  buildDailyReport,
  calculateCustomerRating,
  calculateDecorScore,
  calculateDemandMultiplier,
  calculateTipAmount,
} from './economy';
import {
  findNearestWalkableAdjacent,
  findPath,
  isWalkable,
  validateEquipmentPlacement,
} from './pathfinding';

let nextUid = 1;
function uid(prefix: string): string {
  nextUid += 1;
  return `${prefix}_${Date.now().toString(36)}_${nextUid}`;
}

const CUSTOMER_NAMES: Record<CustomerType, string[]> = {
  student: ['小宇', '安安', '阿哲', '彤彤', '阿翔', '沛沛'],
  office: ['林經理', '陳專員', 'Vivian', 'Kevin', '雅婷', '志明'],
  vip: ['美食家艾倫', '主廚評論員蘇菲', '星級食評老張'],
};

export class GameSimulation {
  day = 1;
  minuteOfDay = DAY_START_MINUTE;
  speed: GameSpeed = 1;
  money = 2500;
  stars = 1.5;
  totalServed = 0;

  equipment: PlacedEquipment[] = [];
  menu: MenuItem[] = [];
  staff: StaffMember[] = [];
  customers: CustomerAgent[] = [];
  orders: OrderTicket[] = [];
  milestones: MilestoneQuest[] = [];
  reports: DailyReport[] = [];

  // Daily accumulators
  todayRevenue = 0;
  todayTips = 0;
  todayIngredientCost = 0;
  todayServed = 0;
  todayLost = 0;
  todayRatings: number[] = [];
  dayEndedPending = false;

  private spawnCooldownSec = 1.5;
  private tickCount = 0;
  private listeners = new Set<(event: SimEvent) => void>();

  constructor(save?: SaveDataV1) {
    if (save && save.schemaVersion === 1) {
      this.loadSaveData(save);
    } else {
      this.resetNewGame();
    }
  }

  onEvent(cb: (event: SimEvent) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(event: SimEvent): void {
    for (const cb of this.listeners) {
      cb(event);
    }
  }

  resetNewGame(): void {
    this.day = 1;
    this.minuteOfDay = DAY_START_MINUTE;
    this.speed = 1;
    this.money = 2500;
    this.stars = 1.5;
    this.totalServed = 0;
    this.equipment = INITIAL_EQUIPMENT.map((e) => ({ ...e }));
    this.menu = INITIAL_MENU.map((m) => ({ ...m }));
    this.staff = createStarterStaff();
    this.customers = [];
    this.orders = [];
    this.milestones = INITIAL_MILESTONES.map((m) => ({ ...m }));
    this.reports = [];
    this.resetDailyCounters();
  }

  loadSaveData(save: SaveDataV1): void {
    this.day = save.day;
    this.minuteOfDay = DAY_START_MINUTE;
    this.speed = 1;
    this.money = save.money;
    this.stars = save.stars;
    this.totalServed = save.totalServed;
    this.equipment = save.equipment.map((e) => ({
      ...e,
      busyUntilTick: 0,
      assignedStaffId: null,
      occupantId: null,
    }));
    this.menu = save.menu.map((m) => ({ ...m }));
    this.staff = save.staff.map((s) => ({
      ...s,
      x: s.role !== 'chef' && s.x <= KITCHEN_MAX_COL ? KITCHEN_MAX_COL + 1 : s.x,
      state: 'idle',
      path: [],
      targetEquipmentId: null,
      targetOrderId: null,
      workProgress: 0,
    }));
    this.customers = [];
    this.orders = [];
    this.milestones = save.milestones.map((m) => ({ ...m }));
    this.reports = save.reports.map((r) => ({ ...r }));
    this.resetDailyCounters();
  }

  exportSaveData(): SaveDataV1 {
    return {
      schemaVersion: 1,
      day: this.day,
      money: Math.round(this.money),
      stars: this.stars,
      totalServed: this.totalServed,
      equipment: this.equipment.map((e) => ({ ...e })),
      menu: this.menu.map((m) => ({ ...m })),
      staff: this.staff.map((s) => ({ ...s })),
      milestones: this.milestones.map((m) => ({ ...m })),
      reports: this.reports.map((r) => ({ ...r })),
    };
  }

  private resetDailyCounters(): void {
    this.todayRevenue = 0;
    this.todayTips = 0;
    this.todayIngredientCost = 0;
    this.todayServed = 0;
    this.todayLost = 0;
    this.todayRatings = [];
    this.dayEndedPending = false;
    this.spawnCooldownSec = 1.2;
  }

  isRushHour(): boolean {
    return (
      (this.minuteOfDay >= 11 * 60 + 30 && this.minuteOfDay <= 14 * 60) ||
      (this.minuteOfDay >= 17 * 60 + 30 && this.minuteOfDay <= 20 * 60 + 30)
    );
  }

  getUnlockedAvailableMenu(): MenuItem[] {
    const stations = new Set(this.equipment.map((e) => e.type));
    return this.menu.filter((m) => m.unlocked && stations.has(m.station));
  }

  // --- Player Management Actions ---

  placeEquipment(type: EquipmentType, gx: number, gy: number): { ok: boolean; reason?: string; id?: string } {
    const catalog = getEquipmentCatalog(type);
    if (this.money < catalog.cost) {
      return { ok: false, reason: `資金不足（需要 $${catalog.cost}）` };
    }
    const validation = validateEquipmentPlacement(type, gx, gy, this.equipment);
    if (!validation.valid) {
      return { ok: false, reason: validation.reason };
    }
    const item: PlacedEquipment = {
      id: uid('eq'),
      type,
      gx,
      gy,
      level: 1,
      busyUntilTick: 0,
      assignedStaffId: null,
      dirty: false,
      occupantId: null,
    };
    this.money -= catalog.cost;
    this.equipment.push(item);
    this.checkMilestones();
    return { ok: true, id: item.id };
  }

  upgradeEquipment(id: string): { ok: boolean; reason?: string } {
    const eq = this.equipment.find((e) => e.id === id);
    if (!eq) return { ok: false, reason: '找不到設備' };
    const cat = getEquipmentCatalog(eq.type);
    if (eq.level >= cat.maxLevel) return { ok: false, reason: '已達最高等級' };
    const cost = cat.upgradeBaseCost * eq.level;
    if (this.money < cost) return { ok: false, reason: `資金不足（需要 $${cost}）` };
    this.money -= cost;
    eq.level += 1;
    return { ok: true };
  }

  removeEquipment(id: string): { ok: boolean; reason?: string } {
    const idx = this.equipment.findIndex((e) => e.id === id);
    if (idx === -1) return { ok: false, reason: '找不到設備' };
    const eq = this.equipment[idx];
    if (eq.type === 'counter' && this.equipment.filter((e) => e.type === 'counter').length <= 1) {
      return { ok: false, reason: '店內至少需保留 1 座點餐櫃檯' };
    }
    const refund = Math.round(getEquipmentCatalog(eq.type).cost * 0.6);
    this.money += refund;
    this.equipment.splice(idx, 1);

    // Prevent deadlocks if staff, orders, or customers were targeting this equipment
    for (const s of this.staff) {
      if (s.targetEquipmentId === id) {
        s.state = 'idle';
        s.path = [];
        s.targetEquipmentId = null;
        s.targetOrderId = null;
        s.workProgress = 0;
      }
    }
    for (const o of this.orders) {
      if (o.cookStationId === id && o.status === 'cooking') {
        o.status = 'pending_cook';
        o.cookStationId = null;
        o.cookProgress = 0;
      }
    }
    for (const c of this.customers) {
      if (c.boothId === id) {
        c.boothId = null;
        if (c.state === 'seating') {
          c.state = 'eating';
          c.eatTimer = 2.0;
          c.path = [];
        }
      }
    }
    return { ok: true };
  }

  hireStaff(candidate: StaffCandidate): { ok: boolean; reason?: string } {
    if (this.staff.length >= 18) return { ok: false, reason: '員工數量已達上限 (18)' };
    if (this.money < candidate.hireCost) {
      return { ok: false, reason: `資金不足（需要簽約金 $${candidate.hireCost}）` };
    }
    this.money -= candidate.hireCost;
    const counter = this.equipment.find((e) => e.type === 'counter');
    const spawnPos =
      candidate.role === 'chef'
        ? { x: 5, y: 10 }
        : candidate.role === 'cashier'
          ? {
              x: counter ? Math.max(KITCHEN_MAX_COL + 1, counter.gx - 1) : KITCHEN_MAX_COL + 1,
              y: counter ? counter.gy : 10,
            }
          : { x: 14, y: 11 };

    const member: StaffMember = {
      ...candidate,
      id: uid('staff'),
      x: spawnPos.x,
      y: spawnPos.y,
      state: 'idle',
      path: [],
      targetEquipmentId: null,
      targetOrderId: null,
      workProgress: 0,
    };
    this.staff.push(member);
    this.checkMilestones();
    return { ok: true };
  }

  fireStaff(staffId: string): { ok: boolean; reason?: string } {
    if (this.staff.length <= 1) return { ok: false, reason: '至少需保留 1 名員工' };
    const idx = this.staff.findIndex((s) => s.id === staffId);
    if (idx === -1) return { ok: false, reason: '找不到該員工' };
    const removed = this.staff[idx];
    for (const eq of this.equipment) {
      if (eq.assignedStaffId === removed.id) eq.assignedStaffId = null;
    }
    this.staff.splice(idx, 1);
    return { ok: true };
  }

  setMenuPrice(itemId: string, price: number): void {
    const item = this.menu.find((m) => m.id === itemId);
    if (!item) return;
    item.price = Math.max(item.minPrice, Math.min(item.maxPrice, Math.round(price)));
  }

  unlockMenuItem(itemId: string): { ok: boolean; reason?: string } {
    const item = this.menu.find((m) => m.id === itemId);
    if (!item) return { ok: false, reason: '找不到菜單項目' };
    if (item.unlocked) return { ok: true };
    if (this.stars < item.unlockStars) {
      return { ok: false, reason: `需要店面星等達 ${item.unlockStars} ★` };
    }
    if (this.money < item.unlockCost) {
      return { ok: false, reason: `研發資金不足（需要 $${item.unlockCost}）` };
    }
    this.money -= item.unlockCost;
    item.unlocked = true;
    return { ok: true };
  }

  upgradeMenuQuality(itemId: string): { ok: boolean; reason?: string } {
    const item = this.menu.find((m) => m.id === itemId);
    if (!item || !item.unlocked) return { ok: false, reason: '餐點尚未解鎖' };
    if (item.qualityLevel >= 3) return { ok: false, reason: '配方已達頂級品質' };
    const cost = 300 * item.qualityLevel;
    if (this.money < cost) return { ok: false, reason: `資金不足（需要 $${cost}）` };
    this.money -= cost;
    item.qualityLevel += 1;
    return { ok: true };
  }

  startNextDay(): void {
    this.day += 1;
    this.minuteOfDay = DAY_START_MINUTE;
    this.customers = [];
    this.orders = [];
    for (const eq of this.equipment) {
      eq.occupantId = null;
      eq.assignedStaffId = null;
      eq.dirty = false;
    }
    for (const s of this.staff) {
      s.state = 'idle';
      s.path = [];
      s.targetEquipmentId = null;
      s.targetOrderId = null;
      s.workProgress = 0;
    }
    this.resetDailyCounters();
  }

  // --- Main Fixed-Timestep Update ---

  step(realDtSec: number): void {
    if (this.speed === 0 || this.dayEndedPending) return;
    const dt = Math.min(realDtSec, 0.1) * this.speed;
    this.tickCount += 1;

    this.minuteOfDay += dt * GAME_MINUTES_PER_REAL_SEC;

    if (this.minuteOfDay < DAY_END_MINUTE) {
      this.handleCustomerSpawning(dt);
    }

    this.updateStaff(dt);
    this.updateOrders(dt);
    this.updateCustomers(dt);

    if (this.minuteOfDay >= DAY_END_MINUTE && (this.customers.length === 0 || this.minuteOfDay >= DAY_END_MINUTE + 45)) {
      this.finishDay();
    }
  }

  private handleCustomerSpawning(dt: number): void {
    this.spawnCooldownSec -= dt;
    if (this.spawnCooldownSec > 0) return;

    const availableMenu = this.getUnlockedAvailableMenu();
    if (availableMenu.length === 0) {
      this.spawnCooldownSec = 3;
      return;
    }

    const counters = this.equipment.filter((e) => e.type === 'counter' || e.type === 'kiosk');
    if (counters.length === 0 || this.customers.length >= 32) {
      this.spawnCooldownSec = 2;
      return;
    }

    const avgDemand =
      availableMenu.reduce((acc, m) => acc + calculateDemandMultiplier(m), 0) /
      availableMenu.length;
    const decorBonus = calculateDecorScore(this.equipment) * 0.012;
    const rushMultiplier = this.isRushHour() ? 1.75 : 1.0;
    const starMultiplier = 0.8 + (this.stars - 1) * 0.35;

    const spawnRate = Math.max(0.25, avgDemand * rushMultiplier * starMultiplier + decorBonus);
    this.spawnCooldownSec = Math.max(1.8, 5.2 / spawnRate);

    this.spawnCustomer(availableMenu, counters);
  }

  private spawnCustomer(availableMenu: MenuItem[], counters: PlacedEquipment[]): void {
    // Weighted menu choice by demand multiplier
    const weights = availableMenu.map((m) => Math.max(0.1, calculateDemandMultiplier(m)));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalWeight;
    let chosenItem = availableMenu[0];
    for (let i = 0; i < availableMenu.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        chosenItem = availableMenu[i];
        break;
      }
    }

    // Customer type weighted by stars
    const vipChance = Math.min(0.24, Math.max(0.05, (this.stars - 1) * 0.08));
    const roll = Math.random();
    const type: CustomerType =
      roll < vipChance ? 'vip' : roll < vipChance + 0.45 ? 'office' : 'student';

    const names = CUSTOMER_NAMES[type];
    const name = names[Math.floor(Math.random() * names.length)];
    const maxPatience = type === 'office' ? 84 : type === 'vip' ? 94 : 110;

    // Pick the counter/kiosk with the fewest customers currently heading to or waiting at it
    const sortedCounters = [...counters].sort((a, b) => {
      const countA = this.customers.filter(
        (c) =>
          (c.state === 'entering' || c.state === 'queuing' || c.state === 'waiting_food') &&
          c.queueTargetTile &&
          Math.abs(c.queueTargetTile.x - a.gx) <= 6 &&
          Math.abs(c.queueTargetTile.y - a.gy) <= 2,
      ).length;
      const countB = this.customers.filter(
        (c) =>
          (c.state === 'entering' || c.state === 'queuing' || c.state === 'waiting_food') &&
          c.queueTargetTile &&
          Math.abs(c.queueTargetTile.x - b.gx) <= 6 &&
          Math.abs(c.queueTargetTile.y - b.gy) <= 2,
      ).length;
      return countA - countB;
    });
    const targetCounter = sortedCounters[0];
    const standTile = this.findQueueTileForCounter(targetCounter);

    const path = findPath(ENTRANCE_TILE, standTile, this.equipment);

    const customer: CustomerAgent = {
      id: uid('cust'),
      type,
      name,
      x: ENTRANCE_TILE.x,
      y: ENTRANCE_TILE.y,
      state: 'entering',
      path,
      desiredItemId: chosenItem.id,
      orderId: null,
      boothId: null,
      queueTargetTile: standTile,
      patience: maxPatience,
      maxPatience,
      eatTimer: 0,
      satisfaction: 5,
      assetKey: `characters/cust_${type}.webp`,
      moodEmoji: null,
    };

    this.customers.push(customer);
  }

  private findQueueTileForCounter(counter: PlacedEquipment): { x: number; y: number } {
    const occupied = new Set<string>();
    for (const c of this.customers) {
      if (c.state === 'entering' || c.state === 'queuing' || c.state === 'waiting_food') {
        if (c.queueTargetTile) {
          occupied.add(`${c.queueTargetTile.x},${c.queueTargetTile.y}`);
        } else {
          occupied.add(`${Math.round(c.x)},${Math.round(c.y)}`);
        }
      }
    }

    const candidates: Array<{ x: number; y: number }> = [];
    // Primary neat horizontal line in front of counter (+x)
    for (let dx = 1; dx <= 6; dx++) {
      candidates.push({ x: counter.gx + dx, y: counter.gy });
    }
    // Secondary rows (+y and -y)
    for (let dx = 0; dx <= 5; dx++) {
      candidates.push({ x: counter.gx + dx, y: counter.gy + 1 });
      candidates.push({ x: counter.gx + dx, y: counter.gy - 1 });
    }
    for (let dx = 1; dx <= 4; dx++) {
      candidates.push({ x: counter.gx + dx, y: counter.gy + 2 });
    }

    for (const pt of candidates) {
      if (
        pt.x > KITCHEN_MAX_COL &&
        isWalkable(pt.x, pt.y, this.equipment) &&
        !occupied.has(`${pt.x},${pt.y}`)
      ) {
        return pt;
      }
    }

    return (
      findNearestWalkableAdjacent(
        counter.gx,
        counter.gy,
        ENTRANCE_TILE.x,
        ENTRANCE_TILE.y,
        this.equipment,
        (nx) => nx > KITCHEN_MAX_COL,
      ) ?? { x: counter.gx + 1, y: counter.gy }
    );
  }

  private moveAgentAlongPath(
    agent: { x: number; y: number; path: Array<{ x: number; y: number }> },
    speedTilesPerSec: number,
    dt: number,
  ): boolean {
    if (agent.path.length === 0) return true;
    const next = agent.path[0];
    const dx = next.x - agent.x;
    const dy = next.y - agent.y;
    const dist = Math.hypot(dx, dy);
    const stepDist = speedTilesPerSec * dt;

    if (dist <= stepDist) {
      agent.x = next.x;
      agent.y = next.y;
      agent.path.shift();
      return agent.path.length === 0;
    } else {
      agent.x += (dx / dist) * stepDist;
      agent.y += (dy / dist) * stepDist;
      return false;
    }
  }

  private updateCustomers(dt: number): void {
    const toRemove: string[] = [];

    for (const c of this.customers) {
      if (c.state === 'entering') {
        const arrived = this.moveAgentAlongPath(c, 2.5, dt);
        if (arrived) {
          c.state = 'queuing';
          const item = this.menu.find((m) => m.id === c.desiredItemId) ?? this.menu[0];
          const order: OrderTicket = {
            id: uid('ord'),
            customerId: c.id,
            itemId: item.id,
            price: item.price,
            ingredientCost: item.baseCost,
            qualityLevel: item.qualityLevel,
            status: 'queued',
            cookStationId: null,
            cookProgress: 0,
            createdAtMinute: this.minuteOfDay,
          };
          c.orderId = order.id;
          this.orders.push(order);

          // If customer is adjacent to a kiosk, kiosk auto-accepts order immediately!
          const nearKiosk = this.equipment.some(
            (e) =>
              e.type === 'kiosk' &&
              Math.abs(e.gx - Math.round(c.x)) + Math.abs(e.gy - Math.round(c.y)) <= 2,
          );
          if (nearKiosk) {
            order.status = 'pending_cook';
            c.state = 'waiting_food';
            this.todayIngredientCost += order.ingredientCost;
          }
        }
      } else if (c.state === 'queuing' || c.state === 'waiting_food') {
        const drainRate = c.state === 'queuing' ? 3.2 : 2.1;
        c.patience -= drainRate * dt;
        if (c.patience < c.maxPatience * 0.35) {
          c.moodEmoji = 'hurry';
        }
        if (c.patience <= 0) {
          c.moodEmoji = 'angry';
          c.state = 'leaving';
          c.path = findPath({ x: Math.round(c.x), y: Math.round(c.y) }, EXIT_TILE, this.equipment);
          this.todayLost += 1;
          this.emit({ type: 'CUSTOMER_ANGRY', x: c.x, y: c.y });
          if (c.orderId) {
            this.orders = this.orders.filter((o) => o.id !== c.orderId);
          }
          continue;
        }

        const order = this.orders.find((o) => o.id === c.orderId);
        if (order && order.status === 'ready') {
          // If there's no server hired, customer picks up ready food themselves!
          const hasServer = this.staff.some((s) => s.role === 'server');
          if (!hasServer) {
            this.deliverOrderToCustomer(order, c);
          }
        }
      } else if (c.state === 'seating') {
        const arrived = this.moveAgentAlongPath(c, 2.4, dt);
        if (arrived) {
          c.state = 'eating';
          c.eatTimer = 4.5;
          if (c.boothId) {
            const booth = this.equipment.find((e) => e.id === c.boothId);
            if (booth) {
              c.x = booth.gx - 0.25;
              c.y = booth.gy - 0.04;
            }
          }
        }
      } else if (c.state === 'eating') {
        c.eatTimer -= dt;
        if (c.eatTimer <= 0) {
          let exitStart = { x: Math.round(c.x), y: Math.round(c.y) };
          if (c.boothId) {
            const booth = this.equipment.find((e) => e.id === c.boothId);
            if (booth) {
              booth.occupantId = null;
              booth.dirty = true;
              const adj = findNearestWalkableAdjacent(
                booth.gx,
                booth.gy,
                EXIT_TILE.x,
                EXIT_TILE.y,
                this.equipment,
              );
              if (adj) {
                c.x = adj.x;
                c.y = adj.y;
                exitStart = adj;
              }
            }
          }
          c.state = 'leaving';
          c.path = findPath(exitStart, EXIT_TILE, this.equipment);
        }
      } else if (c.state === 'leaving') {
        const arrived = this.moveAgentAlongPath(c, 2.7, dt);
        if (arrived) {
          toRemove.push(c.id);
        }
      }
    }

    if (toRemove.length > 0) {
      this.customers = this.customers.filter((c) => !toRemove.includes(c.id));
    }
  }

  private deliverOrderToCustomer(order: OrderTicket, c: CustomerAgent): void {
    order.status = 'served';
    const item = this.menu.find((m) => m.id === order.itemId) ?? this.menu[0];

    // Find clean booth first, then any unoccupied booth
    const booths = this.equipment.filter((e) => e.type === 'booth' && !e.occupantId);
    const cleanBooth = booths.find((b) => !b.dirty);
    const chosenBooth = cleanBooth ?? booths[0] ?? null;

    const decorScore = calculateDecorScore(this.equipment);
    const rating = calculateCustomerRating({
      customerType: c.type,
      patienceRatio: Math.max(0, c.patience / c.maxPatience),
      item,
      decorScore,
      hadCleanBooth: Boolean(cleanBooth),
      hadDirtyBooth: Boolean(chosenBooth && chosenBooth.dirty),
    });

    const tip = calculateTipAmount(order.price, rating, c.type, chosenBooth?.level ?? 1);
    this.money += order.price + tip;
    this.todayRevenue += order.price;
    this.todayTips += tip;
    this.todayServed += 1;
    this.totalServed += 1;
    this.todayRatings.push(rating);

    c.satisfaction = rating;
    c.moodEmoji = rating >= 4.2 ? 'love' : rating >= 3.2 ? 'happy' : 'neutral';

    this.emit({ type: 'MONEY_EARNED', amount: order.price + tip, x: c.x, y: c.y, isTip: tip > 0 });
    this.emit({ type: 'ORDER_SERVED', x: c.x, y: c.y, rating });
    this.checkMilestones();

    if (chosenBooth) {
      chosenBooth.occupantId = c.id;
      c.boothId = chosenBooth.id;
      const seatTile =
        findNearestWalkableAdjacent(
          chosenBooth.gx,
          chosenBooth.gy,
          Math.round(c.x),
          Math.round(c.y),
          this.equipment,
        ) ?? { x: chosenBooth.gx, y: chosenBooth.gy + 1 };
      c.path = findPath({ x: Math.round(c.x), y: Math.round(c.y) }, seatTile, this.equipment);
      c.state = 'seating';
    } else {
      // Takeout / eat briefly and leave
      c.state = 'eating';
      c.eatTimer = 2.0;
    }
  }

  private updateOrders(dt: number): void {
    for (const order of this.orders) {
      if (order.status !== 'cooking' || !order.cookStationId) continue;
      const station = this.equipment.find((e) => e.id === order.cookStationId);
      const item = this.menu.find((m) => m.id === order.itemId);
      if (!station || !item) continue;

      const chef = this.staff.find((s) => s.targetOrderId === order.id);
      const staffMult = chef ? chef.skill * chef.speed : 0.8;
      const eqMult = 1 + (station.level - 1) * 0.35;

      order.cookProgress += (dt * staffMult * eqMult) / item.cookTimeSec;
      if (chef) chef.workProgress = Math.min(1, order.cookProgress);

      if (order.cookProgress >= 1) {
        order.cookProgress = 1;
        order.status = 'ready';
        station.assignedStaffId = null;
        if (chef) {
          chef.state = 'idle';
          chef.targetOrderId = null;
          chef.targetEquipmentId = null;
          chef.workProgress = 0;
        }
        this.emit({
          type: 'COOKING_COMPLETE',
          x: station.gx,
          y: station.gy,
          station: item.station,
        });
      }
    }
  }

  private updateStaff(dt: number): void {
    for (const s of this.staff) {
      if (s.state === 'walking') {
        const arrived = this.moveAgentAlongPath(s, 3.0 * s.speed, dt);
        if (arrived) {
          if (s.role === 'cashier') {
            s.state = 'working';
            s.workProgress = 0;
          } else if (s.role === 'chef') {
            const order = this.orders.find((o) => o.id === s.targetOrderId);
            if (order && order.status === 'pending_cook') {
              order.status = 'cooking';
              order.cookStationId = s.targetEquipmentId;
              s.state = 'working';
              s.workProgress = 0;
            } else {
              s.state = 'idle';
              s.targetOrderId = null;
              s.targetEquipmentId = null;
            }
          } else if (s.role === 'server') {
            if (s.targetOrderId) {
              const order = this.orders.find((o) => o.id === s.targetOrderId);
              const cust = order ? this.customers.find((c) => c.id === order.customerId) : undefined;
              if (order && order.status === 'ready' && cust) {
                this.deliverOrderToCustomer(order, cust);
              }
              s.state = 'idle';
              s.targetOrderId = null;
            } else if (s.targetEquipmentId) {
              s.state = 'cleaning';
              s.workProgress = 0;
            } else {
              s.state = 'idle';
            }
          }
        }
      } else if (s.state === 'working' && s.role === 'cashier') {
        const eq = this.equipment.find((e) => e.id === s.targetEquipmentId);
        const eqBonus = eq ? 1 + (eq.level - 1) * 0.3 : 1;
        s.workProgress += dt * 1.15 * s.speed * eqBonus;
        if (s.workProgress >= 1) {
          const order = this.orders.find((o) => o.id === s.targetOrderId);
          if (order && order.status === 'queued') {
            order.status = 'pending_cook';
            this.todayIngredientCost += order.ingredientCost;
            const cust = this.customers.find((c) => c.id === order.customerId);
            if (cust && cust.state === 'queuing') {
              cust.state = 'waiting_food';
            }
          }
          s.state = 'idle';
          s.targetOrderId = null;
          s.targetEquipmentId = null;
          s.workProgress = 0;
        }
      } else if (s.state === 'cleaning' && s.role === 'server') {
        s.workProgress += dt * 0.9 * s.speed;
        if (s.workProgress >= 1) {
          const booth = this.equipment.find((e) => e.id === s.targetEquipmentId);
          if (booth) booth.dirty = false;
          s.state = 'idle';
          s.targetEquipmentId = null;
          s.workProgress = 0;
        }
      } else if (s.state === 'idle') {
        this.assignStaffTask(s);
      }
    }
  }

  private assignStaffTask(s: StaffMember): void {
    if (s.role === 'cashier') {
      const queuedOrder = this.orders.find(
        (o) =>
          o.status === 'queued' &&
          !this.staff.some((other) => other.targetOrderId === o.id),
      );
      const counter = this.equipment.find((e) => e.type === 'counter');
      if (queuedOrder && counter) {
        const spot =
          findNearestWalkableAdjacent(
            counter.gx,
            counter.gy,
            Math.round(s.x),
            Math.round(s.y),
            this.equipment,
            (nx) => nx > KITCHEN_MAX_COL,
          ) ??
          findNearestWalkableAdjacent(
            counter.gx,
            counter.gy,
            Math.round(s.x),
            Math.round(s.y),
            this.equipment,
          );
        if (spot) {
          s.targetOrderId = queuedOrder.id;
          s.targetEquipmentId = counter.id;
          s.path = findPath({ x: Math.round(s.x), y: Math.round(s.y) }, spot, this.equipment);
          s.state = 'walking';
        }
      }
    } else if (s.role === 'chef') {
      const pendingOrder = this.orders.find(
        (o) =>
          o.status === 'pending_cook' &&
          !this.staff.some((other) => other.targetOrderId === o.id),
      );
      if (!pendingOrder) return;
      const item = this.menu.find((m) => m.id === pendingOrder.itemId);
      if (!item) return;

      const freeStation = this.equipment.find(
        (e) =>
          e.type === item.station &&
          !e.assignedStaffId &&
          !this.orders.some((o) => o.status === 'cooking' && o.cookStationId === e.id),
      );
      if (!freeStation) return;

      const spot = findNearestWalkableAdjacent(
        freeStation.gx,
        freeStation.gy,
        Math.round(s.x),
        Math.round(s.y),
        this.equipment,
      );
      if (spot) {
        const path = findPath({ x: Math.round(s.x), y: Math.round(s.y) }, spot, this.equipment);
        if (path.length === 0 && (Math.round(s.x) !== spot.x || Math.round(s.y) !== spot.y)) {
          return;
        }
        freeStation.assignedStaffId = s.id;
        s.targetOrderId = pendingOrder.id;
        s.targetEquipmentId = freeStation.id;
        s.path = path;
        s.state = 'walking';
      }
    } else if (s.role === 'server') {
      const readyOrder = this.orders.find(
        (o) =>
          o.status === 'ready' &&
          !this.staff.some((other) => other.targetOrderId === o.id),
      );
      if (readyOrder) {
        const cust = this.customers.find((c) => c.id === readyOrder.customerId);
        if (cust) {
          const spot = findNearestWalkableAdjacent(
            Math.round(cust.x),
            Math.round(cust.y),
            Math.round(s.x),
            Math.round(s.y),
            this.equipment,
          ) ?? { x: Math.round(cust.x), y: Math.round(cust.y) };
          s.targetOrderId = readyOrder.id;
          s.path = findPath({ x: Math.round(s.x), y: Math.round(s.y) }, spot, this.equipment);
          s.state = 'walking';
          return;
        }
      }

      const dirtyBooth = this.equipment.find(
        (e) =>
          e.type === 'booth' &&
          e.dirty &&
          !e.occupantId &&
          !this.staff.some((other) => other.targetEquipmentId === e.id),
      );
      if (dirtyBooth) {
        const spot = findNearestWalkableAdjacent(
          dirtyBooth.gx,
          dirtyBooth.gy,
          Math.round(s.x),
          Math.round(s.y),
          this.equipment,
        );
        if (spot) {
          s.targetEquipmentId = dirtyBooth.id;
          s.path = findPath({ x: Math.round(s.x), y: Math.round(s.y) }, spot, this.equipment);
          s.state = 'walking';
        }
      }
    }
  }

  private checkMilestones(): void {
    for (const m of this.milestones) {
      if (m.completed) continue;
      let reached = false;
      if (m.targetType === 'served' && this.totalServed >= m.targetValue) reached = true;
      if (m.targetType === 'staff' && this.staff.length >= m.targetValue) reached = true;
      if (m.targetType === 'equipment' && this.equipment.length >= m.targetValue) reached = true;
      if (m.targetType === 'stars' && this.stars >= m.targetValue) reached = true;

      if (reached) {
        m.completed = true;
        this.money += m.reward;
        this.emit({ type: 'MILESTONE_COMPLETED', milestone: m });
      }
    }
  }

  private finishDay(): void {
    if (this.dayEndedPending) return;
    this.dayEndedPending = true;

    const report = buildDailyReport({
      day: this.day,
      revenue: this.todayRevenue,
      tips: this.todayTips,
      ingredientCost: this.todayIngredientCost,
      staff: this.staff,
      equipment: this.equipment,
      customersServed: this.todayServed,
      customersLost: this.todayLost,
      ratings: this.todayRatings,
      currentStars: this.stars,
    });

    // Deduct daily wages & upkeep (revenue & ingredient costs were settled live)
    this.money -= report.staffWages + report.upkeepCost;
    this.stars = report.newStars;
    this.reports.push(report);

    // Low-funds safety grant so players never get permanently soft-locked
    if (this.money < 120) {
      const grant = 450;
      this.money += grant;
      this.emit({ type: 'LOW_FUNDS_GRANT', amount: grant });
    }

    this.checkMilestones();
    this.emit({ type: 'DAY_ENDED', report });
  }
}
