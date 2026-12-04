import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  Line,
  ComposedChart,
  ScatterChart,
  Scatter,
  ZAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  DollarSign,
  Filter,
  Layers,
  PackageCheck,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  ANNUAL_STABILITY_SERIES,
  CUSTOMER_SEGMENTS,
  CUSTOMER_SEGMENT_SUMMARY,
  CustomerSegmentName,
  GLOBAL_HEADLINE_METRICS,
  MARKETS,
  MARKET_SHIPPING_MATRIX,
  MarketName,
  PAYMENT_FRAUD_CONCENTRATION,
  SAME_DAY_HOURLY_CLIFF,
  SHIPPING_MODES,
  ShippingModeName,
  TOP_DESTINATION_REGIONS,
  TOP_PRODUCT_CATEGORIES,
  computeFilteredKpis,
} from '../data/groundTruth';

function formatCurrencyCompact(val: number): string {
  if (val >= 1_000_000) {
    return `$${(val / 1_000_000).toFixed(2)}M`;
  }
  if (val >= 1_000) {
    return `$${(val / 1_000).toFixed(1)}K`;
  }
  return `$${val.toFixed(0)}`;
}

function formatNumber(val: number): string {
  return val.toLocaleString('en-US');
}

type GranularityMode = 'order' | 'item';
type MatrixTab = 'matrix' | 'regions' | 'segments';
type CategoryChartMode = 'bar' | 'scatter';

interface ExecutiveDashboardProps {
  disableChartAnimations?: boolean;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  disableChartAnimations = false,
}) => {
  const [granularity, setGranularity] = useState<GranularityMode>('order');
  const [marketFilter, setMarketFilter] = useState<'All' | MarketName>('All');
  const [modeFilter, setModeFilter] = useState<'All' | ShippingModeName>('All');
  const [segmentFilter, setSegmentFilter] = useState<'All' | CustomerSegmentName>('All');
  const [categoryChartMode, setCategoryChartMode] = useState<CategoryChartMode>('bar');
  const [activeTableTab, setActiveTableTab] = useState<MatrixTab>('matrix');

  const kpis = useMemo(
    () => computeFilteredKpis(marketFilter, modeFilter, segmentFilter),
    [marketFilter, modeFilter, segmentFilter]
  );

  const isFiltered =
    marketFilter !== 'All' || modeFilter !== 'All' || segmentFilter !== 'All';

  const resetFilters = () => {
    setMarketFilter('All');
    setModeFilter('All');
    setSegmentFilter('All');
  };

  const shippingSlaGapData = useMemo(() => {
    const orderModes: ShippingModeName[] = [
      'First Class',
      'Second Class',
      'Same Day',
      'Standard Class',
    ];
    return orderModes.map((mode) => {
      const cells = MARKET_SHIPPING_MATRIX.filter(
        (c) => c.shippingMode === mode && (marketFilter === 'All' || c.market === marketFilter)
      );
      const totalOrders = cells.reduce((s, c) => s + c.orders, 0);
      const totalLate = cells.reduce((s, c) => s + c.lateOrders, 0);
      const weightedSched =
        totalOrders > 0
          ? cells.reduce((s, c) => s + c.scheduledDays * c.orders, 0) / totalOrders
          : 0;
      const weightedReal =
        totalOrders > 0
          ? cells.reduce((s, c) => s + c.actualDaysMean * c.orders, 0) / totalOrders
          : 0;
      const lateRatePct = totalOrders > 0 ? (totalLate / totalOrders) * 100 : 0;

      return {
        mode,
        scheduledDays: Number(weightedSched.toFixed(2)),
        actualDays: Number(weightedReal.toFixed(2)),
        lateRatePct: Number(lateRatePct.toFixed(2)),
        orders: totalOrders,
        lateOrders: totalLate,
        isDimmed: modeFilter !== 'All' && modeFilter !== mode,
      };
    });
  }, [marketFilter, modeFilter]);

  const categoryData = useMemo(
    () =>
      TOP_PRODUCT_CATEGORIES.map((c) => ({
        ...c,
        salesM: Number((c.sales / 1_000_000).toFixed(2)),
        profitK: Number((c.profit / 1_000).toFixed(1)),
      })),
    []
  );

  const visibleMatrixRows = useMemo(() => {
    return MARKET_SHIPPING_MATRIX.filter(
      (c) =>
        (marketFilter === 'All' || c.market === marketFilter) &&
        (modeFilter === 'All' || c.shippingMode === modeFilter)
    );
  }, [marketFilter, modeFilter]);

  const visibleRegions = useMemo(() => {
    return TOP_DESTINATION_REGIONS.filter(
      (r) => marketFilter === 'All' || r.market === marketFilter
    );
  }, [marketFilter]);

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#334155]">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight text-balance">
              Executive Fulfilment & Margin BI Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Deduplicated transactional telemetry across Jan 2015 – Jan 2018 ·{' '}
              <span className="text-slate-300 font-mono tabular-nums">65,752</span> unique orders ·{' '}
              <span className="text-slate-300 font-mono tabular-nums">62,897</span> active fulfillable orders ·{' '}
              <span className="text-slate-300 font-mono tabular-nums">172,765</span> active items
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Metric Granularity Toggle"
              className="inline-flex items-center bg-[#0F172A] border border-[#334155] rounded-lg p-1"
            >
              <button
                type="button"
                onClick={() => setGranularity('order')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  granularity === 'order'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Order-Level View (62,897 Active Orders)
              </button>
              <button
                type="button"
                onClick={() => setGranularity('item')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  granularity === 'item'
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Item-Level View (172,765 Active Items)
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label
              htmlFor="market-filter"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Market Corridor
            </label>
            <select
              id="market-filter"
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value as 'All' | MarketName)}
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="All">All Markets (5)</option>
              {MARKETS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mode-filter"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Shipping Mode
            </label>
            <select
              id="mode-filter"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'All' | ShippingModeName)}
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="All">All Modes (4)</option>
              {SHIPPING_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="segment-filter"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Customer Segment
            </label>
            <select
              id="segment-filter"
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value as 'All' | CustomerSegmentName)}
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="All">All Segments (3)</option>
              {CUSTOMER_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 h-[38px]">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {isFiltered
                  ? `Slice: ${marketFilter} · ${modeFilter} · ${segmentFilter}`
                  : 'Showing full active baseline'}
              </span>
            </div>
            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#0F172A] border border-[#334155] rounded-lg hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Primary Fulfilment KPIs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">
              {granularity === 'order' ? 'Active Fulfillable Orders' : 'Active Order Items'}
            </span>
            <Layers className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
              {granularity === 'order'
                ? formatNumber(kpis.ordersCount)
                : formatNumber(kpis.itemsCount)}
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {!isFiltered ? (
                granularity === 'order' ? (
                  <>
                    <span className="font-mono tabular-nums text-slate-300">65,752</span> total unique
                    (excl. <span className="font-mono tabular-nums text-rose-400">2,855</span> Canceled/Fraud)
                  </>
                ) : (
                  <>
                    <span className="font-mono tabular-nums text-slate-300">180,519</span> total raw rows ·{' '}
                    <span className="font-mono tabular-nums text-slate-300">2.75</span> items/order avg
                  </>
                )
              ) : (
                <>
                  Filtered slice ·{' '}
                  <span className="font-mono tabular-nums text-slate-300">
                    {((kpis.ordersCount / GLOBAL_HEADLINE_METRICS.activeFulfillableOrders) * 100).toFixed(1)}%
                  </span>{' '}
                  of active orders
                </>
              )}
            </p>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Active Late Delivery Rate</span>
            <Clock className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold font-mono tabular-nums ${
                  kpis.lateRatePct >= 50
                    ? 'text-rose-400'
                    : kpis.lateRatePct >= 42
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {kpis.lateRatePct.toFixed(2)}%
              </span>
              <span className="text-xs font-medium text-rose-400">
                {kpis.lateRatePct >= 50 ? 'Breach' : kpis.lateRatePct >= 42 ? 'Elevated' : 'Controlled'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-mono tabular-nums">
              {formatNumber(kpis.lateOrders)} Late · {formatNumber(kpis.advanceOrders)} Adv ·{' '}
              {formatNumber(kpis.onTimeOrders)} On-Time
            </p>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Active Gross Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
              {formatCurrencyCompact(kpis.grossSales)}
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {!isFiltered ? (
                <>
                  <span className="font-mono tabular-nums text-slate-300">$36.78M</span> total ·{' '}
                  <span className="font-mono tabular-nums text-slate-300">$33.05M</span> net after discounts
                </>
              ) : (
                <>
                  Est. net sales:{' '}
                  <span className="font-mono tabular-nums text-slate-300">
                    {formatCurrencyCompact(kpis.netSales)}
                  </span>{' '}
                  after discounts
                </>
              )}
            </p>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Active Net Profit</span>
            <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                {formatCurrencyCompact(kpis.netProfit)}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-300">
                {!isFiltered ? '12.00%' : `${kpis.netMarginPct.toFixed(2)}%`} margin
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {!isFiltered ? (
                <>
                  <span className="font-mono tabular-nums text-slate-300">$3.97M</span> total ·{' '}
                  <span className="font-mono tabular-nums text-rose-400">-$2.49M</span> lost on{' '}
                  <span className="font-mono tabular-nums text-slate-300">13,293</span> orders
                </>
              ) : (
                <>
                  Global leakage:{' '}
                  <span className="font-mono tabular-nums text-rose-400">-$2.49M</span> across negative orders
                </>
              )}
            </p>
          </div>
        </div>

        <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Express SLA Failure Share</span>
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-amber-400">
                {kpis.expressShareOfLatePct.toFixed(2)}%
              </span>
              <span className="text-xs font-medium text-amber-400">Structural</span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              <span className="font-mono tabular-nums text-slate-300">
                {formatNumber(kpis.expressLateOrders)}
              </span>{' '}
              of{' '}
              <span className="font-mono tabular-nums text-slate-300">
                {formatNumber(kpis.lateOrders)}
              </span>{' '}
              late orders from First &amp; Second Class
            </p>
          </div>
        </div>
      </section>

      {kpis.isSegmentScaled && (
        <div className="text-xs text-slate-400 flex items-center gap-2 px-1">
          <PackageCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            Segment cross-filter applied using audited segment volume &amp; late-rate ratios (Consumer 57.25%, Corporate 57.16%, Home Office 57.74%).
          </span>
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <article
          data-capture="chart-1"
          className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                1. Shipping Mode SLA Gap: Promised vs. Actual Transit Days
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                First Class promises 1.0d but takes 2.00d (100.0% late). Second Class promises 2.0d but takes 4.00d (79.99% late) — identical to Standard Class (3.99d).
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-amber-400 shrink-0">
              {marketFilter === 'All' ? 'All Markets' : marketFilter}
            </span>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={shippingSlaGapData}
                margin={{ top: 10, right: 16, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="mode"
                  tick={{ fill: '#CBD5E1', fontSize: 12 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="days"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 4.5]}
                  label={{
                    value: 'Days',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#94A3B8',
                    fontSize: 11,
                    offset: 16,
                  }}
                />
                <YAxis
                  yAxisId="pct"
                  orientation="right"
                  tick={{ fill: '#F43F5E', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 105]}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(value, name) => {
                    const label = String(name ?? '');
                    if (label === 'Late Rate %') return [`${value ?? 0}%`, label];
                    return [`${value ?? 0} days`, label];
                  }}
                />
                <Bar
                  yAxisId="days"
                  dataKey="scheduledDays"
                  name="Scheduled SLA (Days)"
                  fill="#64748B"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                  isAnimationActive={!disableChartAnimations}
                />
                <Bar
                  yAxisId="days"
                  dataKey="actualDays"
                  name="Actual Mean (Days)"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                  isAnimationActive={!disableChartAnimations}
                />
                <Line
                  yAxisId="pct"
                  type="monotone"
                  dataKey="lateRatePct"
                  name="Late Rate %"
                  stroke="#F43F5E"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: '#F43F5E', stroke: '#0F172A', strokeWidth: 2 }}
                  isAnimationActive={!disableChartAnimations}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Slate Bar: Scheduled SLA · Amber Bar: Actual Transit · Rose Line: Late Rate %</span>
            <span className="font-mono tabular-nums text-slate-300">
              19,405 Express late orders (53.83% of all breaches)
            </span>
          </div>
        </article>

        <article
          data-capture="chart-2"
          className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                2. The Noon Cutoff Binary Cliff on Same-Day Orders (00:00–23:00)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                100% deterministic split: 0.00% late for all 1,759 orders placed 00:00–11:59 vs. 100.00% late for all 1,648 orders placed 12:00–23:59.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-emerald-400 shrink-0">
              n = 3,407 Same-Day
            </span>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAME_DAY_HOURLY_CLIFF}
                margin={{ top: 10, right: 12, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey="hourLabel"
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 105]}
                  unit="%"
                />
                <ReferenceLine
                  x="12:00"
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  label={{
                    value: '12:00 Cutoff',
                    fill: '#F59E0B',
                    fontSize: 11,
                    position: 'top',
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(_val, _name, item) => {
                    const row = item?.payload as typeof SAME_DAY_HOURLY_CLIFF[0] | undefined;
                    if (!row) return ['', ''];
                    return [
                      `${row.lateRatePct.toFixed(0)}% Late (${row.orders} orders · ${row.lateOrders} missed)`,
                      row.window,
                    ];
                  }}
                />
                <Bar
                  dataKey="lateRatePct"
                  name="Hourly Late Rate %"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={!disableChartAnimations}
                >
                  {SAME_DAY_HOURLY_CLIFF.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={entry.hour < 12 ? '#10B981' : '#F43F5E'}
                      fillOpacity={entry.hour < 12 ? 0.35 : 0.9}
                      stroke={entry.hour < 12 ? '#10B981' : '#F43F5E'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-emerald-400 font-mono tabular-nums">
              00:00–11:59: 1,759 orders · 0.00% late
            </span>
            <span className="text-rose-400 font-mono tabular-nums">
              12:00–23:59: 1,648 orders · 100.00% late
            </span>
          </div>
        </article>

        <article className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                3. Category Sales vs. Profit Margin &amp; SLA Risk
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Fishing leads volume ($6.64M), while Cameras exhibits the highest category SLA breach rate (61.21% late despite 12.98% margin).
              </p>
            </div>
            <div className="inline-flex bg-[#0F172A] border border-[#334155] rounded-lg p-0.5 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setCategoryChartMode('bar')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  categoryChartMode === 'bar'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Ranked Bar
              </button>
              <button
                type="button"
                onClick={() => setCategoryChartMode('scatter')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  categoryChartMode === 'scatter'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Margin vs Risk
              </button>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {categoryChartMode === 'bar' ? (
                <ComposedChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={{ stroke: '#334155' }}
                    tickLine={false}
                    unit="M"
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={118}
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                    formatter={(_val, _name, item) => {
                      const d = item?.payload as typeof categoryData[0] | undefined;
                      if (!d) return ['', ''];
                      return [
                        `$${d.salesM}M sales · $${d.profitK}K profit · ${d.marginPct}% margin · ${d.lateRatePct}% late`,
                        d.category,
                      ];
                    }}
                  />
                  <Bar dataKey="salesM" name="Gross Sales ($M)" radius={[0, 4, 4, 0]} barSize={18}>
                    {categoryData.map((c) => (
                      <Cell
                        key={c.category}
                        fill={c.isHighRisk ? '#F43F5E' : '#10B981'}
                        fillOpacity={c.isHighRisk ? 0.95 : 0.8}
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              ) : (
                <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    type="number"
                    dataKey="marginPct"
                    name="Margin %"
                    domain={[11.0, 13.3]}
                    unit="%"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    label={{ value: 'Net Margin %', position: 'bottom', fill: '#94A3B8', fontSize: 11, offset: -4 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="lateRatePct"
                    name="Late Rate %"
                    domain={[56.0, 62.0]}
                    unit="%"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <ZAxis type="number" dataKey="salesM" range={[90, 520]} name="Sales ($M)" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3', stroke: '#64748B' }}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                    formatter={(_val, _name, item) => {
                      const d = item?.payload as typeof categoryData[0] | undefined;
                      if (!d) return ['', ''];
                      return [
                        `${d.lateRatePct}% late · ${d.marginPct}% margin · $${d.salesM}M sales`,
                        d.category,
                      ];
                    }}
                  />
                  <Scatter name="Categories" data={categoryData}>
                    {categoryData.map((c) => (
                      <Cell
                        key={c.category}
                        fill={c.isHighRisk ? '#F43F5E' : '#10B981'}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-rose-400 inline-flex items-center gap-1.5 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              High-Risk Callout: Cameras (61.21% late · $254.0K sales · $29.6K profit)
            </span>
            <span className="font-mono tabular-nums text-slate-400">
              Top 8 Core Categories: 56.9%–57.4% late
            </span>
          </div>
        </article>

        <article
          data-capture="chart-4"
          className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col"
        >
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-100">
              4. Multi-Year SLA Stability &amp; TRANSFER Fraud Concentration
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Late rates stay flat across 2015–2017 (~57.3%), proving structural rules failure. Meanwhile, 100.0% of all 2,855 Canceled &amp; Fraud orders ($1.57M) hit TRANSFER payments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3 flex flex-col">
              <div className="text-xs font-medium text-slate-300 mb-2">
                Annual Active Late Rate Stability (2015–2017)
              </div>
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ANNUAL_STABILITY_SERIES}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: '#CBD5E1', fontSize: 12 }}
                      axisLine={{ stroke: '#334155' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[50, 62]}
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '0.5rem',
                        fontSize: '12px',
                        color: '#F1F5F9',
                      }}
                      formatter={(val) => [`${Number(val ?? 0).toFixed(2)}%`, 'Active Late Rate']}
                    />
                    <Bar
                      dataKey="lateRatePct"
                      fill="#F59E0B"
                      radius={[4, 4, 0, 0]}
                      barSize={36}
                      isAnimationActive={!disableChartAnimations}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
                <span>2015: 57.17%</span>
                <span>2016: 57.61%</span>
                <span>2017: 57.03%</span>
              </div>
            </div>

            <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-slate-300 mb-2">
                  Canceled &amp; Suspected Fraud by Payment Type
                </div>
                <div className="h-[145px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={PAYMENT_FRAUD_CONCENTRATION}
                      layout="vertical"
                      margin={{ top: 4, right: 12, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fill: '#94A3B8', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                      />
                      <YAxis
                        type="category"
                        dataKey="method"
                        width={72}
                        tick={{ fill: '#CBD5E1', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          borderColor: '#334155',
                          borderRadius: '0.5rem',
                          fontSize: '12px',
                          color: '#F1F5F9',
                        }}
                        formatter={(_v, _n, item) => {
                          const r = item?.payload as typeof PAYMENT_FRAUD_CONCENTRATION[0] | undefined;
                          if (!r) return ['', ''];
                          return [
                            `${r.totalExcludedOrders.toLocaleString()} orders ($${r.totalExcludedSalesK.toFixed(1)}K)`,
                            `${r.shareOfFraudCancelPct.toFixed(1)}% Share`,
                          ];
                        }}
                      />
                      <Bar
                        dataKey="shareOfFraudCancelPct"
                        radius={[0, 4, 4, 0]}
                        barSize={18}
                        isAnimationActive={!disableChartAnimations}
                      >
                        {PAYMENT_FRAUD_CONCENTRATION.map((row) => (
                          <Cell
                            key={row.method}
                            fill={row.method === 'TRANSFER' ? '#F43F5E' : '#10B981'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-[#1E293B] space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-rose-400 font-medium">TRANSFER Canceled</span>
                  <span className="font-mono tabular-nums text-slate-200">1,367 orders · $744.4K</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-rose-400 font-medium">TRANSFER Suspected Fraud</span>
                  <span className="font-mono tabular-nums text-slate-200">1,488 orders · $825.9K</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-400 font-medium">DEBIT / PAYMENT / CASH</span>
                  <span className="font-mono tabular-nums text-emerald-400">0 orders (0.0%)</span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#334155]">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Multi-Dimensional Breakdown Explorer
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any Market × Mode row or Segment row to cross-filter the executive KPI cards above.
            </p>
          </div>
          <div className="inline-flex bg-[#0F172A] border border-[#334155] rounded-lg p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTableTab('matrix')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'matrix'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Market × Shipping Matrix ({visibleMatrixRows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTableTab('regions')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'regions'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Top Destination Regions ({visibleRegions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTableTab('segments')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'segments'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Customer Segments (3)
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {activeTableTab === 'matrix' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#334155] text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-4">Market</th>
                  <th className="py-2.5 px-3">Shipping Mode</th>
                  <th className="py-2.5 px-3 text-right">Active Orders</th>
                  <th className="py-2.5 px-3 text-right">Late Orders</th>
                  <th className="py-2.5 px-3 text-right">Late Rate</th>
                  <th className="py-2.5 px-3 text-right">Sched Days</th>
                  <th className="py-2.5 px-3 text-right">Actual Mean</th>
                  <th className="py-2.5 px-3 text-right">Gross Sales</th>
                  <th className="py-2.5 pl-3 text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]/60">
                {visibleMatrixRows.map((row) => {
                  const isLateCritical = row.lateRatePct >= 79;
                  const isLateModerate = row.lateRatePct >= 45 && row.lateRatePct < 79;
                  return (
                    <tr
                      key={`${row.market}-${row.shippingMode}`}
                      onClick={() => {
                        setMarketFilter(row.market);
                        setModeFilter(row.shippingMode);
                      }}
                      className="hover:bg-[#0F172A]/70 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 pr-4 font-medium text-slate-200">{row.market}</td>
                      <td className="py-2.5 px-3 text-slate-300">{row.shippingMode}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                        {formatNumber(row.orders)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                        {formatNumber(row.lateOrders)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                          isLateCritical
                            ? 'text-rose-400'
                            : isLateModerate
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {row.lateRatePct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-400">
                        {row.scheduledDays.toFixed(1)}d
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                        {row.actualDaysMean.toFixed(2)}d
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                        ${formatNumber(row.sales)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-400">
                        ${formatNumber(row.profit)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTableTab === 'regions' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#334155] text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-4">Destination Region</th>
                  <th className="py-2.5 px-3">Parent Market</th>
                  <th className="py-2.5 px-3 text-right">Active Orders</th>
                  <th className="py-2.5 px-3 text-right">Late Delivery Rate</th>
                  <th className="py-2.5 px-3 text-right">Gross Sales</th>
                  <th className="py-2.5 pl-3 text-right">Risk Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]/60">
                {visibleRegions.map((reg) => (
                  <tr
                    key={reg.region}
                    onClick={() => setMarketFilter(reg.market)}
                    className="hover:bg-[#0F172A]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-200">{reg.region}</td>
                    <td className="py-2.5 px-3 text-slate-300">{reg.market}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                      {formatNumber(reg.orders)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                        reg.isHighRisk ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {reg.lateRatePct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                      ${reg.salesM.toFixed(2)}M
                    </td>
                    <td className="py-2.5 pl-3 text-right text-xs">
                      {reg.isHighRisk ? (
                        <span className="text-rose-400 font-medium inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Highest Regional Late Rate
                        </span>
                      ) : (
                        <span className="text-slate-400 inline-flex items-center gap-1">
                          Filter Market <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTableTab === 'segments' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#334155] text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-4">Customer Segment</th>
                  <th className="py-2.5 px-3 text-right">Active Orders</th>
                  <th className="py-2.5 px-3 text-right">Volume Share</th>
                  <th className="py-2.5 px-3 text-right">Late Delivery Rate</th>
                  <th className="py-2.5 px-3 text-right">Active Gross Sales</th>
                  <th className="py-2.5 pl-3 text-right">Active Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]/60">
                {CUSTOMER_SEGMENT_SUMMARY.map((seg) => (
                  <tr
                    key={seg.segment}
                    onClick={() => setSegmentFilter(seg.segment)}
                    className="hover:bg-[#0F172A]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-200">{seg.segment}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                      {formatNumber(seg.orders)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                      {(seg.sharePct * 100).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-400 font-semibold">
                      {seg.lateRatePct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                      ${(seg.sales / 1_000_000).toFixed(2)}M
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                      ${(seg.profit / 1_000_000).toFixed(2)}M
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
