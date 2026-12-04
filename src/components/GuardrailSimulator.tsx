import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  SlidersHorizontal,
  Webhook,
} from 'lucide-react';
import { MARKETS, MarketName, PaymentMethodName, SHIPPING_MODES, ShippingModeName } from '../data/groundTruth';
import { SimulatorCategory, SimulatorInput, runPcgeSimulation } from '../data/rulesEngine';

const SIMULATOR_CATEGORIES: SimulatorCategory[] = [
  'Fishing',
  'Cleats',
  'Camping & Hiking',
  'Cardio Equipment',
  "Women's Apparel",
  'Cameras',
];

const PAYMENT_METHODS: PaymentMethodName[] = ['DEBIT', 'PAYMENT', 'CASH', 'TRANSFER'];

interface PresetScenario {
  label: string;
  input: SimulatorInput;
}

const PRESETS: PresetScenario[] = [
  {
    label: 'Afternoon Same-Day + Cameras',
    input: {
      category: 'Cameras',
      market: 'Europe',
      shippingMode: 'Same Day',
      orderHour: 15,
      discountPct: 14,
      paymentMethod: 'DEBIT',
      orderValue: 620,
    },
  },
  {
    label: 'TRANSFER Fraud + Deep Discount + Africa',
    input: {
      category: 'Fishing',
      market: 'Africa',
      shippingMode: 'First Class',
      orderHour: 10,
      discountPct: 24,
      paymentMethod: 'TRANSFER',
      orderValue: 850,
    },
  },
  {
    label: 'Morning Standard Nominal',
    input: {
      category: 'Cleats',
      market: 'USCA',
      shippingMode: 'Standard Class',
      orderHour: 9,
      discountPct: 10,
      paymentMethod: 'DEBIT',
      orderValue: 220,
    },
  },
];

export const GuardrailSimulator: React.FC = () => {
  const [input, setInput] = useState<SimulatorInput>(PRESETS[0].input);
  const [copiedJson, setCopiedJson] = useState(false);

  const outcome = useMemo(() => runPcgeSimulation(input), [input]);
  const formattedJson = useMemo(
    () => JSON.stringify(outcome.pcge.webhookPayload, null, 2),
    [outcome]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight text-balance">
              Order &amp; Campaign Pre-Flight Decision Engine
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Non-invasive middleware demonstrating Playwell&apos;s 5 deterministic guardrail rules before WMS pick release and ad-spend commitment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 mr-1">Test Scenarios:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setInput(p.input)}
                className="px-3 py-1.5 text-xs font-medium bg-[#0F172A] border border-[#334155] text-slate-200 rounded-lg hover:border-emerald-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 bg-[#1E293B] border border-[#334155] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#334155]">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-100">
              Order &amp; Campaign Inputs
            </h2>
          </div>

          <div>
            <label htmlFor="sim-category" className="block text-xs font-medium text-slate-300 mb-1.5">
              1. Product Category
            </label>
            <select
              id="sim-category"
              value={input.category}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, category: e.target.value as SimulatorCategory }))
              }
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              {SIMULATOR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} {cat === 'Cameras' ? '(61.21% High-Risk SLA)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-market" className="block text-xs font-medium text-slate-300 mb-1.5">
              2. Market Corridor
            </label>
            <select
              id="sim-market"
              value={input.market}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, market: e.target.value as MarketName }))
              }
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              {MARKETS.map((m) => (
                <option key={m} value={m}>
                  {m} {m === 'Africa' ? '(High-Latency Corridor)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-mode" className="block text-xs font-medium text-slate-300 mb-1.5">
              3. Requested Shipping Mode
            </label>
            <select
              id="sim-mode"
              value={input.shippingMode}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, shippingMode: e.target.value as ShippingModeName }))
              }
              className="w-full bg-[#0F172A] border border-[#334155] text-slate-100 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              {SHIPPING_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="sim-hour" className="font-medium text-slate-300">
                4. Order Timestamp Hour
              </label>
              <span className="font-mono tabular-nums text-slate-100 font-semibold">
                {String(input.orderHour).padStart(2, '0')}:00{' '}
                <span className={input.orderHour >= 12 ? 'text-rose-400' : 'text-emerald-400'}>
                  ({input.orderHour >= 12 ? 'Post-Noon' : 'Pre-Noon'})
                </span>
              </span>
            </div>
            <input
              id="sim-hour"
              type="range"
              min={0}
              max={23}
              step={1}
              value={input.orderHour}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, orderHour: Number(e.target.value) }))
              }
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>00:00</span>
              <span className="text-amber-400">12:00 Cutoff</span>
              <span>23:00</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="sim-discount" className="font-medium text-slate-300">
                5. Campaign Discount Rate
              </label>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  input.discountPct > 18 ? 'text-rose-400' : 'text-slate-100'
                }`}
              >
                {input.discountPct}%
              </span>
            </div>
            <input
              id="sim-discount"
              type="range"
              min={0}
              max={25}
              step={1}
              value={input.discountPct}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, discountPct: Number(e.target.value) }))
              }
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>0%</span>
              <span className="text-amber-400">15% Floor Cap</span>
              <span>25%</span>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300 mb-1.5">
              6. Payment Method
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, paymentMethod: method }))}
                  className={`py-2 px-1 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                    input.paymentMethod === method
                      ? method === 'TRANSFER'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-[#0F172A] border-[#334155] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="sim-value" className="font-medium text-slate-300">
                7. Order Value (USD)
              </label>
              <span className="font-mono tabular-nums text-slate-100 font-semibold">
                ${input.orderValue.toLocaleString()}
              </span>
            </div>
            <input
              id="sim-value"
              type="range"
              min={50}
              max={1500}
              step={10}
              value={input.orderValue}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, orderValue: Number(e.target.value) }))
              }
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>$50</span>
              <span className="text-amber-400">$250 Hold Gate</span>
              <span>$1,500</span>
            </div>
          </div>
        </section>

        <div className="lg:col-span-8 space-y-6">
          <div
            data-capture="sim-comparison"
            className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
          >
            <article className="bg-[#1E293B] border border-rose-500/40 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
                  <h3 className="text-base font-semibold text-slate-100">
                    Legacy Un-Gated Execution
                  </h3>
                  <span
                    className={`text-xs font-mono font-semibold inline-flex items-center gap-1 ${
                      outcome.legacy.riskStatus === 'NOMINAL'
                        ? 'text-emerald-400'
                        : outcome.legacy.riskStatus === 'ELEVATED RISK'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                    {outcome.legacy.riskStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                    <div className="text-xs text-slate-400">SLA Breach Risk</div>
                    <div
                      className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                        outcome.legacy.slaBreachRiskPct >= 50
                          ? 'text-rose-400'
                          : outcome.legacy.slaBreachRiskPct >= 40
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {outcome.legacy.slaBreachRiskPct.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                      Promised {outcome.legacy.promisedSlaDays.toFixed(1)}d vs {outcome.legacy.expectedActualDays.toFixed(2)}d real
                    </div>
                  </div>

                  <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                    <div className="text-xs text-slate-400">Net Margin Impact</div>
                    <div
                      className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                        outcome.legacy.netMarginDollar < 0
                          ? 'text-rose-400'
                          : outcome.legacy.netMarginPct < 3
                          ? 'text-amber-400'
                          : 'text-slate-100'
                      }`}
                    >
                      {outcome.legacy.netMarginDollar < 0
                        ? `-$${Math.abs(outcome.legacy.netMarginDollar).toFixed(2)}`
                        : `$${outcome.legacy.netMarginDollar.toFixed(2)}`}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                      {outcome.legacy.netMarginPct.toFixed(2)}% unit margin
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3.5">
                <div className="text-xs font-medium text-slate-400 mb-1">
                  Legacy Operational Action
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {outcome.legacy.operationalAction}
                </p>
              </div>
            </article>

            <article className="bg-[#1E293B] border border-emerald-500/40 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
                  <h3 className="text-base font-semibold text-slate-100">
                    PCGE Guardrail Execution
                  </h3>
                  <span
                    className={`text-xs font-mono font-semibold inline-flex items-center gap-1 ${
                      outcome.pcge.approvalStatus === 'APPROVED'
                        ? 'text-emerald-400'
                        : outcome.pcge.approvalStatus === 'GUARDRAIL ADJUSTED'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    {outcome.pcge.approvalStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                    <div className="text-xs text-slate-400">Guarded SLA Breach Risk</div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
                      {outcome.pcge.slaBreachRiskPct.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-300 font-mono tabular-nums mt-1 truncate">
                      {outcome.pcge.effectiveSlaLabel}
                    </div>
                  </div>

                  <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                    <div className="text-xs text-slate-400">Protected Margin</div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
                      ${outcome.pcge.netMarginDollar.toFixed(2)}
                    </div>
                    <div className="text-[11px] text-slate-300 font-mono tabular-nums mt-1">
                      {outcome.pcge.netMarginPct.toFixed(2)}% margin
                      {outcome.pcge.marginProtectedDollar > 0 && (
                        <span className="text-emerald-400">
                          {' '}
                          (+${outcome.pcge.marginProtectedDollar.toFixed(2)} saved)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3.5">
                <div className="text-xs font-medium text-slate-400 mb-1">
                  PCGE Operational Action
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {outcome.pcge.operationalAction}
                </p>
              </div>
            </article>
          </div>

          <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
              <h3 className="text-base font-semibold text-slate-100">
                Deterministic Rules Evaluation Log
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-300">
                {outcome.pcge.triggeredRules.length} of 5 rules triggered
              </span>
            </div>

            {outcome.pcge.triggeredRules.length === 0 ? (
              <div className="mt-4 bg-[#0F172A] border border-[#334155] rounded-lg p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-emerald-400">
                    All 5 Guardrail Checks Passed — Clean Release
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    No afternoon cutoff breach, express SLA distortion, margin floor violation, TRANSFER fraud risk, or corridor throttle detected for this configuration.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {outcome.pcge.triggeredRules.map((rule) => {
                  const colorText =
                    rule.severity === 'blocked'
                      ? 'text-rose-400'
                      : rule.severity === 'throttled'
                      ? 'text-amber-400'
                      : 'text-amber-400';
                  return (
                    <div
                      key={rule.ruleId}
                      className="bg-[#0F172A] border border-[#334155] rounded-lg p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className={`w-4 h-4 shrink-0 ${colorText}`} />
                          <span className="text-sm font-semibold text-slate-100">
                            {rule.ruleId}: {rule.ruleName}
                          </span>
                        </div>
                        <span className={`text-xs font-mono font-semibold ${colorText}`}>
                          {rule.badgeText}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2">{rule.actionSummary}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Empirical Basis: {rule.rationale}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            data-capture="sim-webhook"
            className="bg-[#1E293B] border border-[#334155] rounded-xl p-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#334155]">
              <div className="flex items-center gap-2">
                <Webhook className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="text-base font-semibold text-slate-100">
                  Live Middleware Webhook Payload
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F172A] border border-[#334155] text-slate-200 rounded-lg hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied JSON
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy JSON
                  </>
                )}
              </button>
            </div>
            <pre className="mt-3 bg-[#0F172A] border border-[#334155] rounded-lg p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
              {formattedJson}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
};
