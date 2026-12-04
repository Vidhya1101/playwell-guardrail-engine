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
import { RotateCcw } from 'lucide-react';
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
      };
    });
  }, [marketFilter]);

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
    <div>
      <section className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#D8D2C5]">
        <div className="lg:col-span-7">
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-[#1F1E1C] text-balance">
            Where Playwell Loses Time and Margin Before Campaign Launch
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base sm:text-[17px] leading-[1.6] text-[#57534E] max-w-[65ch]">
            Across <span className="font-mono tabular-nums text-[#1F1E1C]">62,897</span> active
            fulfillable orders (<span className="font-mono tabular-nums text-[#1F1E1C]">172,765</span>{' '}
            active line items, Jan 2015–Jan 2018), late deliveries stay flat near 57.3% because
            checkout SLA promises, afternoon Same-Day cutoffs, and deep discounts operate unchecked.
          </p>
        </div>
      </section>

      <section
        aria-label="Primary Fulfilment KPIs"
        className="my-12 border border-[#D8D2C5] bg-[#F8F6F1] rounded-[2px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#D8D2C5]"
      >
        <div className="p-6 flex flex-col justify-between gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
            {granularity === 'order' ? 'Active Orders' : 'Active Order Items'}
          </span>
          <div>
            <div className="font-editorial text-[44px] sm:text-[48px] leading-none text-[#1F1E1C] tabular-nums">
              {granularity === 'order'
                ? formatNumber(kpis.ordersCount)
                : formatNumber(kpis.itemsCount)}
            </div>
            <p className="text-xs text-[#57534E] mt-3 leading-relaxed">
              {!isFiltered ? (
                granularity === 'order' ? (
                  <>
                    <span className="font-mono tabular-nums text-[#1F1E1C]">65,752</span> unique
                    orders ·{' '}
                    <span className="font-mono tabular-nums text-[#C85A32]">2,855</span> excluded
                  </>
                ) : (
                  <>
                    <span className="font-mono tabular-nums text-[#1F1E1C]">180,519</span> raw
                    rows · <span className="font-mono tabular-nums text-[#1F1E1C]">2.75</span>{' '}
                    items/order
                  </>
                )
              ) : (
                <>
                  Slice share:{' '}
                  <span className="font-mono tabular-nums text-[#1F1E1C]">
                    {(
                      (kpis.ordersCount / GLOBAL_HEADLINE_METRICS.activeFulfillableOrders) *
                      100
                    ).toFixed(1)}
                    %
                  </span>{' '}
                  of active orders
                </>
              )}
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
              Late Delivery Rate
            </span>
            <span
              className={`text-[11px] font-mono font-semibold ${
                kpis.lateRatePct >= 50
                  ? 'text-[#C85A32]'
                  : kpis.lateRatePct >= 42
                  ? 'text-[#A66E29]'
                  : 'text-[#2E5339]'
              }`}
            >
              {kpis.lateRatePct >= 50 ? 'Breach' : kpis.lateRatePct >= 42 ? 'Watch' : 'On Target'}
            </span>
          </div>
          <div>
            <div
              className={`font-editorial text-[44px] sm:text-[48px] leading-none tabular-nums ${
                kpis.lateRatePct >= 50
                  ? 'text-[#C85A32]'
                  : kpis.lateRatePct >= 42
                  ? 'text-[#A66E29]'
                  : 'text-[#2E5339]'
              }`}
            >
              {kpis.lateRatePct.toFixed(2)}%
            </div>
            <p className="text-xs font-mono tabular-nums text-[#57534E] mt-3 leading-relaxed">
              {formatNumber(kpis.lateOrders)} Late · {formatNumber(kpis.advanceOrders)} Adv ·{' '}
              {formatNumber(kpis.onTimeOrders)} On-Time
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
            Active Gross Sales
          </span>
          <div>
            <div className="font-editorial text-[44px] sm:text-[48px] leading-none text-[#1F1E1C] tabular-nums">
              {formatCurrencyCompact(kpis.grossSales)}
            </div>
            <p className="text-xs text-[#57534E] mt-3 leading-relaxed">
              {!isFiltered ? (
                <>
                  <span className="font-mono tabular-nums text-[#1F1E1C]">$36.78M</span> total ·{' '}
                  <span className="font-mono tabular-nums text-[#1F1E1C]">$33.05M</span> net
                </>
              ) : (
                <>
                  Est. net:{' '}
                  <span className="font-mono tabular-nums text-[#1F1E1C]">
                    {formatCurrencyCompact(kpis.netSales)}
                  </span>{' '}
                  post-discount
                </>
              )}
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
              Net Profit
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#2E5339] font-semibold">
              {!isFiltered ? '12.00%' : `${kpis.netMarginPct.toFixed(2)}%`} margin
            </span>
          </div>
          <div>
            <div className="font-editorial text-[44px] sm:text-[48px] leading-none text-[#2E5339] tabular-nums">
              {formatCurrencyCompact(kpis.netProfit)}
            </div>
            <p className="text-xs text-[#57534E] mt-3 leading-relaxed">
              {!isFiltered ? (
                <>
                  <span className="font-mono tabular-nums text-[#1F1E1C]">$3.97M</span> total ·{' '}
                  <span className="font-mono tabular-nums text-[#C85A32]">-$2.49M</span> lost on{' '}
                  <span className="font-mono tabular-nums text-[#1F1E1C]">13,293</span> orders
                </>
              ) : (
                <>
                  Global loss pool:{' '}
                  <span className="font-mono tabular-nums text-[#C85A32]">-$2.49M</span> negative
                  orders
                </>
              )}
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
              Express SLA Breach Share
            </span>
            <span className="text-[11px] font-mono font-semibold text-[#C85A32]">
              Structural
            </span>
          </div>
          <div>
            <div className="font-editorial text-[44px] sm:text-[48px] leading-none text-[#C85A32] tabular-nums">
              {kpis.expressShareOfLatePct.toFixed(2)}%
            </div>
            <p className="text-xs text-[#57534E] mt-3 leading-relaxed">
              <span className="font-mono tabular-nums text-[#1F1E1C]">
                {formatNumber(kpis.expressLateOrders)}
              </span>{' '}
              of{' '}
              <span className="font-mono tabular-nums text-[#1F1E1C]">
                {formatNumber(kpis.lateOrders)}
              </span>{' '}
              late orders from First &amp; Second Class
            </p>
          </div>
        </div>
      </section>

      <section className="mb-12 bg-[#EDE9DF] border border-[#D8D2C5] rounded-[2px] p-5">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            <div>
              <label
                htmlFor="market-filter"
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#57534E] mb-1.5"
              >
                Market
              </label>
              <select
                id="market-filter"
                value={marketFilter}
                onChange={(e) => setMarketFilter(e.target.value as 'All' | MarketName)}
                className="w-full bg-[#F8F6F1] border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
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
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#57534E] mb-1.5"
              >
                Shipping Mode
              </label>
              <select
                id="mode-filter"
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'All' | ShippingModeName)}
                className="w-full bg-[#F8F6F1] border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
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
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#57534E] mb-1.5"
              >
                Segment
              </label>
              <select
                id="segment-filter"
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value as 'All' | CustomerSegmentName)}
                className="w-full bg-[#F8F6F1] border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
              >
                <option value="All">All Segments (3)</option>
                {CUSTOMER_SEGMENTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Order vs Item View Toggle"
              className="inline-flex items-center bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-1"
            >
              <button
                type="button"
                onClick={() => setGranularity('order')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  granularity === 'order'
                    ? 'bg-[#C85A32] text-[#F8F6F1] font-semibold'
                    : 'text-[#57534E] hover:text-[#1F1E1C]'
                }`}
              >
                Order-Level (62,897)
              </button>
              <button
                type="button"
                onClick={() => setGranularity('item')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  granularity === 'item'
                    ? 'bg-[#C85A32] text-[#F8F6F1] font-semibold'
                    : 'text-[#57534E] hover:text-[#1F1E1C]'
                }`}
              >
                Item-Level (172,765)
              </button>
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1F1E1C] bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] hover:border-[#C85A32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {kpis.isSegmentScaled && (
          <p className="mt-3 pt-3 border-t border-[#D8D2C5] text-xs text-[#57534E]">
            Segment cross-filter active using audited volume and late-rate ratios (Consumer 57.25%,
            Corporate 57.16%, Home Office 57.74%).
          </p>
        )}
      </section>

      <section className="py-12 border-t border-[#D8D2C5] grid grid-cols-1 xl:grid-cols-12 gap-8">
        <article
          data-capture="chart-1"
          className="xl:col-span-7 bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-6 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="font-editorial text-2xl sm:text-[28px] leading-tight text-[#1F1E1C]">
                Shipping Mode SLA Gap: Promised vs. Actual Transit Days
              </h2>
              <p className="text-sm text-[#57534E] mt-1.5 max-w-[65ch]">
                First Class promises 1.0d but averages 2.00d (100.0% late). Second Class promises
                2.0d yet moves at 4.00d (79.99% late)—identical to Standard Class (3.99d).
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#C85A32] shrink-0">
              {marketFilter === 'All' ? 'All Markets' : marketFilter}
            </span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={shippingSlaGapData}
                margin={{ top: 10, right: 16, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" vertical={false} />
                <XAxis
                  dataKey="mode"
                  tick={{ fill: '#1F1E1C', fontSize: 12 }}
                  axisLine={{ stroke: '#D8D2C5' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="days"
                  tick={{ fill: '#57534E', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 4.5]}
                  label={{
                    value: 'Days',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#57534E',
                    fontSize: 11,
                    offset: 16,
                  }}
                />
                <YAxis
                  yAxisId="pct"
                  orientation="right"
                  tick={{ fill: '#C85A32', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 105]}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#EDE9DF',
                    borderColor: '#D8D2C5',
                    borderRadius: '2px',
                    fontSize: '12px',
                    color: '#1F1E1C',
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
                  fill="#B8B0A0"
                  radius={[2, 2, 0, 0]}
                  barSize={26}
                  isAnimationActive={!disableChartAnimations}
                />
                <Bar
                  yAxisId="days"
                  dataKey="actualDays"
                  name="Actual Mean (Days)"
                  fill="#C85A32"
                  radius={[2, 2, 0, 0]}
                  barSize={26}
                  isAnimationActive={!disableChartAnimations}
                />
                <Line
                  yAxisId="pct"
                  type="monotone"
                  dataKey="lateRatePct"
                  name="Late Rate %"
                  stroke="#1F1E1C"
                  strokeWidth={2}
                  dot={{ r: 5, fill: '#C85A32', stroke: '#F8F6F1', strokeWidth: 2 }}
                  isAnimationActive={!disableChartAnimations}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-[#D8D2C5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>Taupe: Scheduled SLA · Terracotta: Actual Transit · Ink Line: Late Rate %</span>
            <span className="font-mono tabular-nums text-[#1F1E1C]">
              19,405 Express late orders (53.83% of breaches)
            </span>
          </div>
        </article>

        <article
          data-capture="chart-2"
          className="xl:col-span-5 bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-6 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="font-editorial text-2xl sm:text-[28px] leading-tight text-[#1F1E1C]">
                Noon Cutoff Binary Cliff on Same-Day Orders
              </h2>
              <p className="text-sm text-[#57534E] mt-1.5 max-w-[65ch]">
                Exact split across 3,407 Same-Day orders: 0.00% late from 00:00–11:59 vs. 100.00%
                late from 12:00–23:59.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#2E5339] shrink-0">
              n = 3,407
            </span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAME_DAY_HOURLY_CLIFF}
                margin={{ top: 14, right: 10, left: -12, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" vertical={false} />
                <XAxis
                  dataKey="hourLabel"
                  tick={{ fill: '#57534E', fontSize: 10 }}
                  axisLine={{ stroke: '#D8D2C5' }}
                  tickLine={false}
                  interval={3}
                />
                <YAxis
                  tick={{ fill: '#57534E', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 105]}
                  unit="%"
                />
                <ReferenceLine
                  x="12:00"
                  stroke="#A66E29"
                  strokeDasharray="4 4"
                  label={{
                    value: '12:00 Cutoff',
                    fill: '#A66E29',
                    fontSize: 11,
                    position: 'top',
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#EDE9DF',
                    borderColor: '#D8D2C5',
                    borderRadius: '2px',
                    fontSize: '12px',
                    color: '#1F1E1C',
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
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={!disableChartAnimations}
                >
                  {SAME_DAY_HOURLY_CLIFF.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={entry.hour < 12 ? '#2E5339' : '#C85A32'}
                      fillOpacity={entry.hour < 12 ? 0.5 : 0.92}
                      stroke={entry.hour < 12 ? '#2E5339' : '#C85A32'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-[#D8D2C5] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#2E5339] font-mono tabular-nums font-medium">
              00:00–11:59: 1,759 orders · 0.00% late
            </span>
            <span className="text-[#C85A32] font-mono tabular-nums font-medium">
              12:00–23:59: 1,648 orders · 100.00% late
            </span>
          </div>
        </article>
      </section>

      <section className="py-12 border-t border-[#D8D2C5] grid grid-cols-1 xl:grid-cols-12 gap-8">
        <article className="xl:col-span-6 bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
            <div>
              <h2 className="font-editorial text-2xl sm:text-[28px] leading-tight text-[#1F1E1C]">
                Category Sales vs. Breach Risk
              </h2>
              <p className="text-sm text-[#57534E] mt-1.5 max-w-[65ch]">
                Fishing leads gross volume ($6.64M), while Cameras has the highest category breach
                rate (61.21% late despite 12.98% margin).
              </p>
            </div>
            <div className="inline-flex bg-[#EDE9DF] border border-[#D8D2C5] rounded-[2px] p-0.5 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setCategoryChartMode('bar')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  categoryChartMode === 'bar'
                    ? 'bg-[#C85A32] text-[#F8F6F1]'
                    : 'text-[#57534E] hover:text-[#1F1E1C]'
                }`}
              >
                Ranked Bar
              </button>
              <button
                type="button"
                onClick={() => setCategoryChartMode('scatter')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  categoryChartMode === 'scatter'
                    ? 'bg-[#C85A32] text-[#F8F6F1]'
                    : 'text-[#57534E] hover:text-[#1F1E1C]'
                }`}
              >
                Margin vs Risk
              </button>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {categoryChartMode === 'bar' ? (
                <ComposedChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#57534E', fontSize: 11 }}
                    axisLine={{ stroke: '#D8D2C5' }}
                    tickLine={false}
                    unit="M"
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={122}
                    tick={{ fill: '#1F1E1C', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#EDE9DF',
                      borderColor: '#D8D2C5',
                      borderRadius: '2px',
                      fontSize: '12px',
                      color: '#1F1E1C',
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
                  <Bar dataKey="salesM" name="Gross Sales ($M)" radius={[0, 2, 2, 0]} barSize={18}>
                    {categoryData.map((c) => (
                      <Cell
                        key={c.category}
                        fill={c.isHighRisk ? '#C85A32' : '#2E5339'}
                        fillOpacity={c.isHighRisk ? 0.95 : 0.82}
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              ) : (
                <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" />
                  <XAxis
                    type="number"
                    dataKey="marginPct"
                    name="Margin %"
                    domain={[11.0, 13.3]}
                    unit="%"
                    tick={{ fill: '#57534E', fontSize: 11 }}
                    label={{
                      value: 'Net Margin %',
                      position: 'bottom',
                      fill: '#57534E',
                      fontSize: 11,
                      offset: -4,
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="lateRatePct"
                    name="Late Rate %"
                    domain={[56.0, 62.0]}
                    unit="%"
                    tick={{ fill: '#57534E', fontSize: 11 }}
                  />
                  <ZAxis type="number" dataKey="salesM" range={[90, 520]} name="Sales ($M)" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3', stroke: '#B8B0A0' }}
                    contentStyle={{
                      backgroundColor: '#EDE9DF',
                      borderColor: '#D8D2C5',
                      borderRadius: '2px',
                      fontSize: '12px',
                      color: '#1F1E1C',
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
                        fill={c.isHighRisk ? '#C85A32' : '#2E5339'}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-[#D8D2C5] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#C85A32] font-medium">
              Cameras risk callout: 61.21% late · $254.0K sales · $29.6K profit
            </span>
            <span className="font-mono tabular-nums text-[#57534E]">
              Core 8 categories: 56.9%–57.4% late
            </span>
          </div>
        </article>

        <article
          data-capture="chart-4"
          className="xl:col-span-6 bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-6 flex flex-col"
        >
          <div className="mb-5">
            <h2 className="font-editorial text-2xl sm:text-[28px] leading-tight text-[#1F1E1C]">
              Multi-Year Stability &amp; TRANSFER Fraud Concentration
            </h2>
            <p className="text-sm text-[#57534E] mt-1.5 max-w-[65ch]">
              Late rates stay flat across 2015–2017 (~57.3%), while 100.0% of all 2,855 Canceled &amp;
              Suspected Fraud orders ($1.57M) hit TRANSFER payments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            <div className="bg-[#EDE9DF]/65 border border-[#D8D2C5] rounded-[2px] p-4 flex flex-col">
              <div className="text-xs font-semibold text-[#1F1E1C] mb-2">
                Annual Active Late Rate (2015–2017)
              </div>
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ANNUAL_STABILITY_SERIES}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: '#1F1E1C', fontSize: 12 }}
                      axisLine={{ stroke: '#D8D2C5' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[50, 62]}
                      tick={{ fill: '#57534E', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#EDE9DF',
                        borderColor: '#D8D2C5',
                        borderRadius: '2px',
                        fontSize: '12px',
                        color: '#1F1E1C',
                      }}
                      formatter={(val) => [`${Number(val ?? 0).toFixed(2)}%`, 'Active Late Rate']}
                    />
                    <Bar
                      dataKey="lateRatePct"
                      fill="#A66E29"
                      radius={[2, 2, 0, 0]}
                      barSize={36}
                      isAnimationActive={!disableChartAnimations}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 pt-2 border-t border-[#D8D2C5] flex items-center justify-between text-xs font-mono tabular-nums text-[#57534E]">
                <span>2015: 57.17%</span>
                <span>2016: 57.61%</span>
                <span>2017: 57.03%</span>
              </div>
            </div>

            <div className="bg-[#EDE9DF]/65 border border-[#D8D2C5] rounded-[2px] p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#1F1E1C] mb-2">
                  Canceled &amp; Fraud Share by Payment
                </div>
                <div className="h-[145px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={PAYMENT_FRAUD_CONCENTRATION}
                      layout="vertical"
                      margin={{ top: 4, right: 12, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#D8D2C5" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fill: '#57534E', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                      />
                      <YAxis
                        type="category"
                        dataKey="method"
                        width={72}
                        tick={{ fill: '#1F1E1C', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#EDE9DF',
                          borderColor: '#D8D2C5',
                          borderRadius: '2px',
                          fontSize: '12px',
                          color: '#1F1E1C',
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
                        radius={[0, 2, 2, 0]}
                        barSize={18}
                        isAnimationActive={!disableChartAnimations}
                      >
                        {PAYMENT_FRAUD_CONCENTRATION.map((row) => (
                          <Cell
                            key={row.method}
                            fill={row.method === 'TRANSFER' ? '#C85A32' : '#2E5339'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-[#D8D2C5] space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#C85A32] font-medium">TRANSFER Canceled</span>
                  <span className="font-mono tabular-nums text-[#1F1E1C]">1,367 · $744.4K</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#C85A32] font-medium">TRANSFER Fraud</span>
                  <span className="font-mono tabular-nums text-[#1F1E1C]">1,488 · $825.9K</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#2E5339] font-medium">DEBIT / PAYMENT / CASH</span>
                  <span className="font-mono tabular-nums text-[#2E5339]">0 orders (0.0%)</span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="pt-12 border-t border-[#D8D2C5]">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6">
          <div>
            <h2 className="font-editorial text-3xl text-[#1F1E1C]">
              Corridor &amp; Segment Operations Ledger
            </h2>
            <p className="text-sm text-[#57534E] mt-1 max-w-[65ch]">
              Select any Market × Shipping row, Destination Region, or Customer Segment row to
              cross-filter headline figures above.
            </p>
          </div>
          <div className="flex items-center gap-6 border-b border-[#D8D2C5] self-start">
            <button
              type="button"
              onClick={() => setActiveTableTab('matrix')}
              className={`pb-2.5 border-b-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'matrix'
                  ? 'border-[#C85A32] text-[#1F1E1C] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1F1E1C]'
              }`}
            >
              Market × Shipping ({visibleMatrixRows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTableTab('regions')}
              className={`pb-2.5 border-b-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'regions'
                  ? 'border-[#C85A32] text-[#1F1E1C] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1F1E1C]'
              }`}
            >
              Top Regions ({visibleRegions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTableTab('segments')}
              className={`pb-2.5 border-b-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTableTab === 'segments'
                  ? 'border-[#C85A32] text-[#1F1E1C] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1F1E1C]'
              }`}
            >
              Customer Segments (3)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#D8D2C5] rounded-[2px] bg-[#F8F6F1]">
          {activeTableTab === 'matrix' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#EDE9DF] border-b border-[#D8D2C5] text-[11px] uppercase tracking-[0.08em] font-semibold text-[#57534E]">
                  <th className="py-3 px-4">Market</th>
                  <th className="py-3 px-3">Shipping Mode</th>
                  <th className="py-3 px-3 text-right">Active Orders</th>
                  <th className="py-3 px-3 text-right">Late Orders</th>
                  <th className="py-3 px-3 text-right">Late Rate</th>
                  <th className="py-3 px-3 text-right">Sched Days</th>
                  <th className="py-3 px-3 text-right">Actual Mean</th>
                  <th className="py-3 px-3 text-right">Gross Sales</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D2C5]">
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
                      className="hover:bg-[#EDE9DF]/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium text-[#1F1E1C]">{row.market}</td>
                      <td className="py-3 px-3 text-[#57534E]">{row.shippingMode}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                        {formatNumber(row.orders)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                        {formatNumber(row.lateOrders)}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${
                          isLateCritical
                            ? 'text-[#C85A32]'
                            : isLateModerate
                            ? 'text-[#A66E29]'
                            : 'text-[#2E5339]'
                        }`}
                      >
                        {row.lateRatePct.toFixed(2)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                        {row.scheduledDays.toFixed(1)}d
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                        {row.actualDaysMean.toFixed(2)}d
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                        ${formatNumber(row.sales)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2E5339] font-medium">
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
                <tr className="bg-[#EDE9DF] border-b border-[#D8D2C5] text-[11px] uppercase tracking-[0.08em] font-semibold text-[#57534E]">
                  <th className="py-3 px-4">Destination Region</th>
                  <th className="py-3 px-3">Market</th>
                  <th className="py-3 px-3 text-right">Active Orders</th>
                  <th className="py-3 px-3 text-right">Late Delivery Rate</th>
                  <th className="py-3 px-3 text-right">Gross Sales</th>
                  <th className="py-3 px-4 text-right">Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D2C5]">
                {visibleRegions.map((reg) => (
                  <tr
                    key={reg.region}
                    onClick={() => setMarketFilter(reg.market)}
                    className="hover:bg-[#EDE9DF]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-medium text-[#1F1E1C]">{reg.region}</td>
                    <td className="py-3 px-3 text-[#57534E]">{reg.market}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                      {formatNumber(reg.orders)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${
                        reg.isHighRisk ? 'text-[#C85A32]' : 'text-[#A66E29]'
                      }`}
                    >
                      {reg.lateRatePct.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                      ${reg.salesM.toFixed(2)}M
                    </td>
                    <td className="py-3 px-4 text-right text-xs">
                      {reg.isHighRisk ? (
                        <span className="text-[#C85A32] font-semibold">
                          Highest Regional Late Rate
                        </span>
                      ) : (
                        <span className="text-[#57534E]">Click to filter market</span>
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
                <tr className="bg-[#EDE9DF] border-b border-[#D8D2C5] text-[11px] uppercase tracking-[0.08em] font-semibold text-[#57534E]">
                  <th className="py-3 px-4">Customer Segment</th>
                  <th className="py-3 px-3 text-right">Active Orders</th>
                  <th className="py-3 px-3 text-right">Volume Share</th>
                  <th className="py-3 px-3 text-right">Late Delivery Rate</th>
                  <th className="py-3 px-3 text-right">Active Gross Sales</th>
                  <th className="py-3 px-4 text-right">Active Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D2C5]">
                {CUSTOMER_SEGMENT_SUMMARY.map((seg) => (
                  <tr
                    key={seg.segment}
                    onClick={() => setSegmentFilter(seg.segment)}
                    className="hover:bg-[#EDE9DF]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-medium text-[#1F1E1C]">{seg.segment}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                      {formatNumber(seg.orders)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                      {(seg.sharePct * 100).toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A66E29] font-semibold">
                      {seg.lateRatePct.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                      ${(seg.sales / 1_000_000).toFixed(2)}M
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2E5339] font-semibold">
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
