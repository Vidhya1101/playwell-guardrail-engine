export type MarketName = 'Africa' | 'Europe' | 'LATAM' | 'Pacific Asia' | 'USCA';
export type ShippingModeName = 'First Class' | 'Same Day' | 'Second Class' | 'Standard Class';
export type CustomerSegmentName = 'Consumer' | 'Corporate' | 'Home Office';
export type PaymentMethodName = 'DEBIT' | 'PAYMENT' | 'CASH' | 'TRANSFER';

export interface MatrixCell {
  market: MarketName;
  shippingMode: ShippingModeName;
  orders: number;
  lateOrders: number;
  lateRatePct: number;
  scheduledDays: number;
  actualDaysMean: number;
  sales: number;
  profit: number;
}

export const MARKETS: MarketName[] = ['Africa', 'Europe', 'LATAM', 'Pacific Asia', 'USCA'];
export const SHIPPING_MODES: ShippingModeName[] = [
  'Standard Class',
  'Second Class',
  'First Class',
  'Same Day',
];
export const CUSTOMER_SEGMENTS: CustomerSegmentName[] = ['Consumer', 'Corporate', 'Home Office'];

export const GLOBAL_HEADLINE_METRICS = {
  totalUniqueOrders: 65752,
  totalOrderItems: 180519,
  activeFulfillableOrders: 62897,
  activeOrderItems: 172765,
  excludedOrders: 2855,
  canceledOrders: 1367,
  canceledSales: 744400,
  suspectedFraudOrders: 1488,
  suspectedFraudSales: 825900,
  activeLateOrders: 36048,
  activeAdvanceOrders: 15126,
  activeOnTimeOrders: 11723,
  activeLateRatePct: 57.31,
  totalGrossSales: 36780000,
  activeGrossSales: 35214430,
  activeNetSales: 33050000,
  totalNetProfit: 3970000,
  activeNetProfit: 3806420,
  overallNetMarginPct: 12.0,
  negativeProfitLeakage: -2490000,
  negativeProfitOrders: 13293,
  expressLateOrders: 19405,
  expressShareOfLatePct: 53.83,
  itemPerActiveOrderRatio: 172765 / 62897,
};

export const MARKET_SHIPPING_MATRIX: MatrixCell[] = [
  { market: 'Africa', shippingMode: 'First Class', orders: 536, lateOrders: 536, lateRatePct: 100.0, scheduledDays: 1.0, actualDaysMean: 2.0, sales: 327363, profit: 41189 },
  { market: 'Africa', shippingMode: 'Same Day', orders: 223, lateOrders: 105, lateRatePct: 47.09, scheduledDays: 0.0, actualDaysMean: 0.47, sales: 128234, profit: 10684 },
  { market: 'Africa', shippingMode: 'Second Class', orders: 685, lateOrders: 551, lateRatePct: 80.44, scheduledDays: 2.0, actualDaysMean: 3.99, sales: 410484, profit: 40798 },
  { market: 'Africa', shippingMode: 'Standard Class', orders: 2245, lateOrders: 894, lateRatePct: 39.82, scheduledDays: 4.0, actualDaysMean: 4.0, sales: 1339883, profit: 147371 },

  { market: 'Europe', shippingMode: 'First Class', orders: 2753, lateOrders: 2753, lateRatePct: 100.0, scheduledDays: 1.0, actualDaysMean: 2.0, sales: 1634959, profit: 188650 },
  { market: 'Europe', shippingMode: 'Same Day', orders: 949, lateOrders: 457, lateRatePct: 48.16, scheduledDays: 0.0, actualDaysMean: 0.48, sales: 550862, profit: 56281 },
  { market: 'Europe', shippingMode: 'Second Class', orders: 3459, lateOrders: 2773, lateRatePct: 80.17, scheduledDays: 2.0, actualDaysMean: 4.01, sales: 2025908, profit: 204843 },
  { market: 'Europe', shippingMode: 'Standard Class', orders: 10602, lateOrders: 4216, lateRatePct: 39.77, scheduledDays: 4.0, actualDaysMean: 3.99, sales: 6193643, profit: 682163 },

  { market: 'LATAM', shippingMode: 'First Class', orders: 2498, lateOrders: 2498, lateRatePct: 100.0, scheduledDays: 1.0, actualDaysMean: 2.0, sales: 1492052, profit: 172241 },
  { market: 'LATAM', shippingMode: 'Same Day', orders: 870, lateOrders: 442, lateRatePct: 50.8, scheduledDays: 0.0, actualDaysMean: 0.51, sales: 497864, profit: 52223 },
  { market: 'LATAM', shippingMode: 'Second Class', orders: 3160, lateOrders: 2510, lateRatePct: 79.43, scheduledDays: 2.0, actualDaysMean: 4.0, sales: 1890856, profit: 210645 },
  { market: 'LATAM', shippingMode: 'Standard Class', orders: 9886, lateOrders: 3889, lateRatePct: 39.34, scheduledDays: 4.0, actualDaysMean: 3.98, sales: 5943557, profit: 633942 },

  { market: 'Pacific Asia', shippingMode: 'First Class', orders: 2543, lateOrders: 2543, lateRatePct: 100.0, scheduledDays: 1.0, actualDaysMean: 2.0, sales: 1208504, profit: 135956 },
  { market: 'Pacific Asia', shippingMode: 'Same Day', orders: 918, lateOrders: 440, lateRatePct: 47.93, scheduledDays: 0.0, actualDaysMean: 0.48, sales: 411603, profit: 45564 },
  { market: 'Pacific Asia', shippingMode: 'Second Class', orders: 3338, lateOrders: 2680, lateRatePct: 80.29, scheduledDays: 2.0, actualDaysMean: 4.0, sales: 1570128, profit: 151624 },
  { market: 'Pacific Asia', shippingMode: 'Standard Class', orders: 10054, lateOrders: 4057, lateRatePct: 40.35, scheduledDays: 4.0, actualDaysMean: 4.01, sales: 4752117, profit: 493023 },

  { market: 'USCA', shippingMode: 'First Class', orders: 1272, lateOrders: 1272, lateRatePct: 100.0, scheduledDays: 1.0, actualDaysMean: 2.0, sales: 745191, profit: 78561 },
  { market: 'USCA', shippingMode: 'Same Day', orders: 447, lateOrders: 204, lateRatePct: 45.64, scheduledDays: 0.0, actualDaysMean: 0.46, sales: 266309, profit: 29430 },
  { market: 'USCA', shippingMode: 'Second Class', orders: 1614, lateOrders: 1289, lateRatePct: 79.86, scheduledDays: 2.0, actualDaysMean: 4.0, sales: 963286, profit: 114951 },
  { market: 'USCA', shippingMode: 'Standard Class', orders: 4845, lateOrders: 1939, lateRatePct: 40.02, scheduledDays: 4.0, actualDaysMean: 4.0, sales: 2861627, profit: 316281 },
];

export interface SegmentSummary {
  segment: CustomerSegmentName;
  orders: number;
  sharePct: number;
  lateRatePct: number;
  sales: number;
  profit: number;
}

export const CUSTOMER_SEGMENT_SUMMARY: SegmentSummary[] = [
  { segment: 'Consumer', orders: 32614, sharePct: 32614 / 62897, lateRatePct: 57.25, sales: 18260000, profit: 1980000 },
  { segment: 'Corporate', orders: 19017, sharePct: 19017 / 62897, lateRatePct: 57.16, sales: 10710000, profit: 1160000 },
  { segment: 'Home Office', orders: 11266, sharePct: 11266 / 62897, lateRatePct: 57.74, sales: 6240000, profit: 670000 },
];

export interface RegionSummary {
  region: string;
  market: MarketName;
  orders: number;
  lateRatePct: number;
  salesM: number;
  isHighRisk?: boolean;
}

export const TOP_DESTINATION_REGIONS: RegionSummary[] = [
  { region: 'Western Europe', market: 'Europe', orders: 9563, lateRatePct: 58.4, salesM: 5.63 },
  { region: 'Central America', market: 'LATAM', orders: 9001, lateRatePct: 57.28, salesM: 5.43 },
  { region: 'South America', market: 'LATAM', orders: 4738, lateRatePct: 56.9, salesM: 2.81 },
  { region: 'Oceania', market: 'Pacific Asia', orders: 4175, lateRatePct: 57.05, salesM: 1.93 },
  { region: 'Southeast Asia', market: 'Pacific Asia', orders: 4173, lateRatePct: 58.02, salesM: 1.85 },
  { region: 'Northern Europe', market: 'Europe', orders: 3564, lateRatePct: 56.0, salesM: 2.07 },
  { region: 'Southern Europe', market: 'Europe', orders: 3390, lateRatePct: 55.9, salesM: 1.96 },
  { region: 'South Asia', market: 'Pacific Asia', orders: 3219, lateRatePct: 57.94, salesM: 1.50 },
  { region: 'Eastern Asia', market: 'Pacific Asia', orders: 3171, lateRatePct: 57.33, salesM: 1.43 },
  { region: 'West of USA', market: 'USCA', orders: 2536, lateRatePct: 57.22, salesM: 1.49 },
  { region: 'Central Africa', market: 'Africa', orders: 533, lateRatePct: 60.04, salesM: 0.32, isHighRisk: true },
];

export interface CategorySummary {
  category: string;
  sales: number;
  profit: number;
  marginPct: number;
  lateRatePct: number;
  isHighRisk?: boolean;
}

export const TOP_PRODUCT_CATEGORIES: CategorySummary[] = [
  { category: 'Fishing', sales: 6640000, profit: 731600, marginPct: 12.26, lateRatePct: 57.34 },
  { category: 'Cleats', sales: 4240000, profit: 474600, marginPct: 12.44, lateRatePct: 57.4 },
  { category: 'Camping & Hiking', sales: 3950000, profit: 409900, marginPct: 11.56, lateRatePct: 56.91 },
  { category: 'Cardio Equipment', sales: 3530000, profit: 363000, marginPct: 11.43, lateRatePct: 56.96 },
  { category: "Women's Apparel", sales: 3010000, profit: 334300, marginPct: 12.35, lateRatePct: 57.05 },
  { category: 'Water Sports', sales: 2980000, profit: 309000, marginPct: 11.53, lateRatePct: 57.24 },
  { category: 'Indoor/Outdoor Games', sales: 2770000, profit: 302400, marginPct: 12.17, lateRatePct: 57.2 },
  { category: "Men's Footwear", sales: 2760000, profit: 296700, marginPct: 11.95, lateRatePct: 57.01 },
  { category: 'Cameras', sales: 254000, profit: 29600, marginPct: 12.98, lateRatePct: 61.21, isHighRisk: true },
];

export interface HourlySameDayPoint {
  hourLabel: string;
  hour: number;
  window: 'Pre-Noon (00:00-11:59)' | 'Post-Noon (12:00-23:59)';
  orders: number;
  lateOrders: number;
  onTimeOrders: number;
  lateRatePct: number;
}

export const SAME_DAY_HOURLY_CLIFF: HourlySameDayPoint[] = [
  { hour: 0, hourLabel: '00:00', window: 'Pre-Noon (00:00-11:59)', orders: 141, lateOrders: 0, onTimeOrders: 141, lateRatePct: 0.0 },
  { hour: 1, hourLabel: '01:00', window: 'Pre-Noon (00:00-11:59)', orders: 138, lateOrders: 0, onTimeOrders: 138, lateRatePct: 0.0 },
  { hour: 2, hourLabel: '02:00', window: 'Pre-Noon (00:00-11:59)', orders: 135, lateOrders: 0, onTimeOrders: 135, lateRatePct: 0.0 },
  { hour: 3, hourLabel: '03:00', window: 'Pre-Noon (00:00-11:59)', orders: 142, lateOrders: 0, onTimeOrders: 142, lateRatePct: 0.0 },
  { hour: 4, hourLabel: '04:00', window: 'Pre-Noon (00:00-11:59)', orders: 146, lateOrders: 0, onTimeOrders: 146, lateRatePct: 0.0 },
  { hour: 5, hourLabel: '05:00', window: 'Pre-Noon (00:00-11:59)', orders: 149, lateOrders: 0, onTimeOrders: 149, lateRatePct: 0.0 },
  { hour: 6, hourLabel: '06:00', window: 'Pre-Noon (00:00-11:59)', orders: 151, lateOrders: 0, onTimeOrders: 151, lateRatePct: 0.0 },
  { hour: 7, hourLabel: '07:00', window: 'Pre-Noon (00:00-11:59)', orders: 148, lateOrders: 0, onTimeOrders: 148, lateRatePct: 0.0 },
  { hour: 8, hourLabel: '08:00', window: 'Pre-Noon (00:00-11:59)', orders: 154, lateOrders: 0, onTimeOrders: 154, lateRatePct: 0.0 },
  { hour: 9, hourLabel: '09:00', window: 'Pre-Noon (00:00-11:59)', orders: 156, lateOrders: 0, onTimeOrders: 156, lateRatePct: 0.0 },
  { hour: 10, hourLabel: '10:00', window: 'Pre-Noon (00:00-11:59)', orders: 152, lateOrders: 0, onTimeOrders: 152, lateRatePct: 0.0 },
  { hour: 11, hourLabel: '11:00', window: 'Pre-Noon (00:00-11:59)', orders: 147, lateOrders: 0, onTimeOrders: 147, lateRatePct: 0.0 },
  { hour: 12, hourLabel: '12:00', window: 'Post-Noon (12:00-23:59)', orders: 143, lateOrders: 143, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 13, hourLabel: '13:00', window: 'Post-Noon (12:00-23:59)', orders: 139, lateOrders: 139, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 14, hourLabel: '14:00', window: 'Post-Noon (12:00-23:59)', orders: 136, lateOrders: 136, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 15, hourLabel: '15:00', window: 'Post-Noon (12:00-23:59)', orders: 140, lateOrders: 140, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 16, hourLabel: '16:00', window: 'Post-Noon (12:00-23:59)', orders: 138, lateOrders: 138, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 17, hourLabel: '17:00', window: 'Post-Noon (12:00-23:59)', orders: 137, lateOrders: 137, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 18, hourLabel: '18:00', window: 'Post-Noon (12:00-23:59)', orders: 135, lateOrders: 135, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 19, hourLabel: '19:00', window: 'Post-Noon (12:00-23:59)', orders: 139, lateOrders: 139, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 20, hourLabel: '20:00', window: 'Post-Noon (12:00-23:59)', orders: 136, lateOrders: 136, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 21, hourLabel: '21:00', window: 'Post-Noon (12:00-23:59)', orders: 134, lateOrders: 134, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 22, hourLabel: '22:00', window: 'Post-Noon (12:00-23:59)', orders: 137, lateOrders: 137, onTimeOrders: 0, lateRatePct: 100.0 },
  { hour: 23, hourLabel: '23:00', window: 'Post-Noon (12:00-23:59)', orders: 134, lateOrders: 134, onTimeOrders: 0, lateRatePct: 100.0 },
];

export const ANNUAL_STABILITY_SERIES = [
  { year: '2015', lateRatePct: 57.17, onTimeAdvancePct: 42.83, note: 'Baseline Year 1' },
  { year: '2016', lateRatePct: 57.61, onTimeAdvancePct: 42.39, note: 'Leap-Year Flat Variance' },
  { year: '2017', lateRatePct: 57.03, onTimeAdvancePct: 42.97, note: 'Pre-Campaign Baseline' },
];

export interface PaymentFraudRow {
  method: PaymentMethodName;
  canceledOrders: number;
  canceledSalesK: number;
  suspectedFraudOrders: number;
  suspectedFraudSalesK: number;
  totalExcludedOrders: number;
  totalExcludedSalesK: number;
  shareOfFraudCancelPct: number;
}

export const PAYMENT_FRAUD_CONCENTRATION: PaymentFraudRow[] = [
  {
    method: 'TRANSFER',
    canceledOrders: 1367,
    canceledSalesK: 744.4,
    suspectedFraudOrders: 1488,
    suspectedFraudSalesK: 825.9,
    totalExcludedOrders: 2855,
    totalExcludedSalesK: 1570.3,
    shareOfFraudCancelPct: 100.0,
  },
  {
    method: 'DEBIT',
    canceledOrders: 0,
    canceledSalesK: 0,
    suspectedFraudOrders: 0,
    suspectedFraudSalesK: 0,
    totalExcludedOrders: 0,
    totalExcludedSalesK: 0,
    shareOfFraudCancelPct: 0.0,
  },
  {
    method: 'PAYMENT',
    canceledOrders: 0,
    canceledSalesK: 0,
    suspectedFraudOrders: 0,
    suspectedFraudSalesK: 0,
    totalExcludedOrders: 0,
    totalExcludedSalesK: 0,
    shareOfFraudCancelPct: 0.0,
  },
  {
    method: 'CASH',
    canceledOrders: 0,
    canceledSalesK: 0,
    suspectedFraudOrders: 0,
    suspectedFraudSalesK: 0,
    totalExcludedOrders: 0,
    totalExcludedSalesK: 0,
    shareOfFraudCancelPct: 0.0,
  },
];

export interface FilteredKpis {
  ordersCount: number;
  itemsCount: number;
  lateOrders: number;
  advanceOrders: number;
  onTimeOrders: number;
  lateRatePct: number;
  grossSales: number;
  netSales: number;
  netProfit: number;
  netMarginPct: number;
  expressLateOrders: number;
  expressShareOfLatePct: number;
  isSegmentScaled: boolean;
}

export function computeFilteredKpis(
  marketFilter: 'All' | MarketName,
  modeFilter: 'All' | ShippingModeName,
  segmentFilter: 'All' | CustomerSegmentName
): FilteredKpis {
  const cells = MARKET_SHIPPING_MATRIX.filter(
    (c) =>
      (marketFilter === 'All' || c.market === marketFilter) &&
      (modeFilter === 'All' || c.shippingMode === modeFilter)
  );

  const rawOrders = cells.reduce((acc, c) => acc + c.orders, 0);
  const rawLate = cells.reduce((acc, c) => acc + c.lateOrders, 0);
  const rawSales = cells.reduce((acc, c) => acc + c.sales, 0);
  const rawProfit = cells.reduce((acc, c) => acc + c.profit, 0);

  const expressLateRaw = cells
    .filter((c) => c.shippingMode === 'First Class' || c.shippingMode === 'Second Class')
    .reduce((acc, c) => acc + c.lateOrders, 0);

  let segShare = 1.0;
  let segSalesShare = 1.0;
  let segProfitShare = 1.0;
  let segLateRatio = 1.0;
  let isSegmentScaled = false;

  if (segmentFilter !== 'All') {
    const seg = CUSTOMER_SEGMENT_SUMMARY.find((s) => s.segment === segmentFilter)!;
    segShare = seg.orders / GLOBAL_HEADLINE_METRICS.activeFulfillableOrders;
    segSalesShare = seg.sales / 35210000;
    segProfitShare = seg.profit / 3810000;
    segLateRatio = seg.lateRatePct / GLOBAL_HEADLINE_METRICS.activeLateRatePct;
    isSegmentScaled = true;
  }

  const isAllMarketAndMode = marketFilter === 'All' && modeFilter === 'All';
  let ordersCount = Math.round(rawOrders * segShare);
  let grossSales = rawSales * segSalesShare;
  let netProfit = rawProfit * segProfitShare;
  let lateOrders = Math.min(ordersCount, Math.round(rawLate * segShare * segLateRatio));

  if (isAllMarketAndMode && segmentFilter !== 'All') {
    const seg = CUSTOMER_SEGMENT_SUMMARY.find((s) => s.segment === segmentFilter)!;
    ordersCount = seg.orders;
    grossSales = seg.sales;
    netProfit = seg.profit;
    lateOrders = Math.round((seg.orders * seg.lateRatePct) / 100);
  }

  const lateRatePct = ordersCount > 0 ? (lateOrders / ordersCount) * 100 : 0;
  const nonLateOrders = Math.max(0, ordersCount - lateOrders);
  const advanceRatio = 15126 / (15126 + 11723);
  const advanceOrders =
    isAllMarketAndMode && segmentFilter === 'All'
      ? GLOBAL_HEADLINE_METRICS.activeAdvanceOrders
      : Math.round(nonLateOrders * advanceRatio);
  const onTimeOrders =
    isAllMarketAndMode && segmentFilter === 'All'
      ? GLOBAL_HEADLINE_METRICS.activeOnTimeOrders
      : nonLateOrders - advanceOrders;

  const expressLateOrders =
    isAllMarketAndMode && segmentFilter === 'All'
      ? GLOBAL_HEADLINE_METRICS.expressLateOrders
      : Math.min(lateOrders, Math.round(expressLateRaw * segShare * segLateRatio));

  const expressShareOfLatePct = lateOrders > 0 ? (expressLateOrders / lateOrders) * 100 : 0;

  const netSales =
    isAllMarketAndMode && segmentFilter === 'All'
      ? GLOBAL_HEADLINE_METRICS.activeNetSales
      : grossSales * (33050000 / 35214430);

  const netMarginPct = netSales > 0 ? (netProfit / netSales) * 100 : 0;
  const itemsCount =
    isAllMarketAndMode && segmentFilter === 'All'
      ? GLOBAL_HEADLINE_METRICS.activeOrderItems
      : Math.round(ordersCount * GLOBAL_HEADLINE_METRICS.itemPerActiveOrderRatio);

  return {
    ordersCount,
    itemsCount,
    lateOrders,
    advanceOrders,
    onTimeOrders,
    lateRatePct,
    grossSales,
    netSales,
    netProfit,
    netMarginPct,
    expressLateOrders,
    expressShareOfLatePct,
    isSegmentScaled,
  };
}
