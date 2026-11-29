import { describe, expect, it } from 'vitest';
import { INITIAL_EQUIPMENT, INITIAL_MENU, createStarterStaff } from '../data/catalog';
import {
  buildDailyReport,
  calculateCustomerRating,
  calculateDemandMultiplier,
} from './economy';

describe('economy & rating', () => {
  it('increases demand when priced below basePrice and reduces when overpriced', () => {
    const base = { ...INITIAL_MENU[0] };
    const cheap = { ...base, price: Math.round(base.basePrice * 0.85) };
    const expensive = { ...base, price: Math.round(base.basePrice * 1.4) };

    expect(calculateDemandMultiplier(cheap)).toBeGreaterThan(1);
    expect(calculateDemandMultiplier(expensive)).toBeLessThan(0.6);
  });

  it('gives higher rating for fast service, clean booth, and upgraded quality', () => {
    const item = { ...INITIAL_MENU[0], qualityLevel: 3 };
    const good = calculateCustomerRating({
      customerType: 'vip',
      patienceRatio: 0.9,
      item,
      decorScore: 40,
      hadCleanBooth: true,
      hadDirtyBooth: false,
    });
    const bad = calculateCustomerRating({
      customerType: 'vip',
      patienceRatio: 0.1,
      item: { ...INITIAL_MENU[0], qualityLevel: 1 },
      decorScore: 0,
      hadCleanBooth: false,
      hadDirtyBooth: true,
    });
    expect(good).toBeGreaterThan(bad);
  });

  it('calculates netProfit accurately in daily report', () => {
    const report = buildDailyReport({
      day: 1,
      revenue: 1500,
      tips: 150,
      ingredientCost: 450,
      staff: createStarterStaff(),
      equipment: INITIAL_EQUIPMENT,
      customersServed: 12,
      customersLost: 0,
      ratings: [4.3, 4.5, 4.1],
      currentStars: 1.5,
    });
    expect(report.netProfit).toBe(1500 + 150 - 450 - report.staffWages - report.upkeepCost);
    expect(report.newStars).toBeGreaterThan(1.5);
  });
});
