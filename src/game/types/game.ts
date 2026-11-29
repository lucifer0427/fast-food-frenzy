export type EquipmentType =
  | 'counter'
  | 'grill'
  | 'fryer'
  | 'drink_machine'
  | 'kiosk'
  | 'booth'
  | 'decor_plant'
  | 'decor_neon';

export type ZoneType = 'kitchen' | 'dining' | 'any';

export interface EquipmentCatalogItem {
  type: EquipmentType;
  name: string;
  description: string;
  cost: number;
  dailyUpkeep: number;
  zone: ZoneType;
  maxLevel: number;
  upgradeBaseCost: number;
  decorBonus: number;
  assetKey: string;
}

export interface PlacedEquipment {
  id: string;
  type: EquipmentType;
  gx: number;
  gy: number;
  level: number;
  busyUntilTick: number;
  assignedStaffId: string | null;
  dirty: boolean;
  occupantId: string | null;
}

export type StationRequirement = 'grill' | 'fryer' | 'drink_machine';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  station: StationRequirement;
  baseCost: number;
  basePrice: number;
  price: number;
  minPrice: number;
  maxPrice: number;
  cookTimeSec: number;
  qualityLevel: number;
  unlocked: boolean;
  unlockCost: number;
  unlockStars: number;
  assetKey: string;
}

export type StaffRole = 'chef' | 'cashier' | 'server';

export type StaffState = 'idle' | 'walking' | 'working' | 'cleaning';

export interface StaffCandidate {
  candidateId: string;
  name: string;
  role: StaffRole;
  speed: number; // 1.0 - 1.6
  skill: number; // 1.0 - 1.6
  stamina: number; // 1.0 - 1.5
  dailyWage: number;
  hireCost: number;
  bio: string;
  assetKey: string;
}

export interface StaffMember extends StaffCandidate {
  id: string;
  x: number; // world grid float coordinates
  y: number;
  state: StaffState;
  path: Array<{ x: number; y: number }>;
  targetEquipmentId: string | null;
  targetOrderId: string | null;
  workProgress: number; // 0..1
}

export type CustomerType = 'student' | 'office' | 'vip';

export type CustomerState =
  | 'entering'
  | 'queuing'
  | 'ordering'
  | 'waiting_food'
  | 'seating'
  | 'eating'
  | 'leaving';

export interface CustomerAgent {
  id: string;
  type: CustomerType;
  name: string;
  x: number;
  y: number;
  state: CustomerState;
  path: Array<{ x: number; y: number }>;
  desiredItemId: string;
  orderId: string | null;
  boothId: string | null;
  queueTargetTile?: { x: number; y: number };
  patience: number; // 0..100
  maxPatience: number;
  eatTimer: number;
  satisfaction: number; // 1..5
  assetKey: string;
  moodEmoji: 'happy' | 'neutral' | 'hurry' | 'angry' | 'love' | null;
}

export type OrderStatus = 'queued' | 'pending_cook' | 'cooking' | 'ready' | 'served';

export interface OrderTicket {
  id: string;
  customerId: string;
  itemId: string;
  price: number;
  ingredientCost: number;
  qualityLevel: number;
  status: OrderStatus;
  cookStationId: string | null;
  cookProgress: number; // 0..1
  createdAtMinute: number;
}

export interface DailyReport {
  day: number;
  revenue: number;
  tips: number;
  ingredientCost: number;
  staffWages: number;
  upkeepCost: number;
  netProfit: number;
  customersServed: number;
  customersLost: number;
  avgRating: number;
  starDelta: number;
  newStars: number;
}

export interface MilestoneQuest {
  id: string;
  title: string;
  description: string;
  reward: number;
  targetType: 'served' | 'stars' | 'equipment' | 'staff' | 'profit';
  targetValue: number;
  completed: boolean;
}

export type GameSpeed = 0 | 1 | 2 | 3;

export type SimEvent =
  | { type: 'MONEY_EARNED'; amount: number; x: number; y: number; isTip?: boolean }
  | { type: 'ORDER_SERVED'; x: number; y: number; rating: number }
  | { type: 'COOKING_COMPLETE'; x: number; y: number; station: StationRequirement }
  | { type: 'CUSTOMER_ANGRY'; x: number; y: number }
  | { type: 'MILESTONE_COMPLETED'; milestone: MilestoneQuest }
  | { type: 'DAY_ENDED'; report: DailyReport }
  | { type: 'LOW_FUNDS_GRANT'; amount: number };

export interface SaveDataV1 {
  schemaVersion: 1;
  day: number;
  money: number;
  stars: number;
  totalServed: number;
  equipment: PlacedEquipment[];
  menu: MenuItem[];
  staff: StaffMember[];
  milestones: MilestoneQuest[];
  reports: DailyReport[];
}
