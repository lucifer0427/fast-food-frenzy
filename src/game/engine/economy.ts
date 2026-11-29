import { getEquipmentCatalog } from '../data/catalog';
import type {
  CustomerType,
  DailyReport,
  MenuItem,
  PlacedEquipment,
  StaffMember,
} from '../types/game';

/**
 * Computes demand multiplier (0.25 .. 1.45) based on price vs basePrice.
 * Fair or slightly discounted pricing boosts demand; overpricing sharply reduces conversion.
 */
export function calculateDemandMultiplier(item: MenuItem): number {
  const ratio = item.price / item.basePrice;
  if (ratio <= 0.85) return 1.38;
  if (ratio <= 1.0) return 1 + (1 - ratio) * 1.4;
  if (ratio <= 1.25) return Math.max(0.55, 1 - (ratio - 1) * 1.6);
  return Math.max(0.2, 0.6 - (ratio - 1.25) * 1.3);
}

export function calculateDecorScore(equipment: PlacedEquipment[]): number {
  return equipment.reduce((sum, eq) => {
    const cat = getEquipmentCatalog(eq.type);
    return sum + cat.decorBonus * (1 + (eq.level - 1) * 0.35);
  }, 0);
}

export function calculateCustomerRating(params: {
  customerType: CustomerType;
  patienceRatio: number; // 0..1 remaining patience
  item: MenuItem;
  decorScore: number;
  hadCleanBooth: boolean;
  hadDirtyBooth: boolean;
}): number {
  const { customerType, patienceRatio, item, decorScore, hadCleanBooth, hadDirtyBooth } = params;

  const priceRatio = item.price / item.basePrice;
  const valueScore = Math.max(1, Math.min(5, 5 - (priceRatio - 0.9) * 3.2));
  const speedScore = Math.max(1, Math.min(5, 1.5 + patienceRatio * 3.7));
  const qualityScore = Math.min(5, 3.2 + (item.qualityLevel - 1) * 0.75);
  const envScore = Math.min(5, 2.4 + decorScore / 22 + (hadCleanBooth ? 0.5 : 0) - (hadDirtyBooth ? 1.1 : 0));

  let weighted = 0;
  if (customerType === 'student') {
    weighted = valueScore * 0.45 + speedScore * 0.25 + qualityScore * 0.2 + envScore * 0.1;
  } else if (customerType === 'office') {
    weighted = speedScore * 0.45 + qualityScore * 0.25 + valueScore * 0.2 + envScore * 0.1;
  } else {
    // VIP critic
    weighted = qualityScore * 0.4 + envScore * 0.35 + speedScore * 0.15 + valueScore * 0.1;
  }

  return Number(Math.max(1, Math.min(5, weighted)).toFixed(2));
}

export function calculateTipAmount(
  orderPrice: number,
  rating: number,
  customerType: CustomerType,
  boothLevel: number,
): number {
  if (rating < 3.6) return 0;
  const baseRate = customerType === 'vip' ? 0.22 : customerType === 'office' ? 0.12 : 0.06;
  const ratingBonus = (rating - 3.5) / 1.5;
  const boothBonus = 1 + (boothLevel - 1) * 0.25;
  return Math.round(orderPrice * baseRate * ratingBonus * boothBonus);
}

export function buildDailyReport(params: {
  day: number;
  revenue: number;
  tips: number;
  ingredientCost: number;
  staff: StaffMember[];
  equipment: PlacedEquipment[];
  customersServed: number;
  customersLost: number;
  ratings: number[];
  currentStars: number;
}): DailyReport {
  const {
    day,
    revenue,
    tips,
    ingredientCost,
    staff,
    equipment,
    customersServed,
    customersLost,
    ratings,
    currentStars,
  } = params;

  const staffWages = staff.reduce((sum, s) => sum + s.dailyWage, 0);
  const upkeepCost = equipment.reduce(
    (sum, eq) => sum + getEquipmentCatalog(eq.type).dailyUpkeep,
    0,
  );
  const netProfit = revenue + tips - ingredientCost - staffWages - upkeepCost;

  const avgRating =
    ratings.length > 0
      ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2))
      : currentStars;

  const lossPenalty = customersLost * 0.04;
  const targetStar = Math.max(1, Math.min(5, avgRating - lossPenalty));
  const rawDelta = (targetStar - currentStars) * 0.28 + (customersServed >= 10 ? 0.08 : 0);
  const starDelta = Number(Math.max(-0.35, Math.min(0.45, rawDelta)).toFixed(2));
  const newStars = Number(Math.max(1, Math.min(5, currentStars + starDelta)).toFixed(2));

  return {
    day,
    revenue,
    tips,
    ingredientCost,
    staffWages,
    upkeepCost,
    netProfit,
    customersServed,
    customersLost,
    avgRating,
    starDelta,
    newStars,
  };
}
