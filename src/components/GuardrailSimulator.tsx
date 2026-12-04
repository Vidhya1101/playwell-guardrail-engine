import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  MARKETS,
  MarketName,
  PaymentMethodName,
  SHIPPING_MODES,
  ShippingModeName,
} from '../data/groundTruth';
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
    label: 'Test afternoon Camera order',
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
    label: 'Test TRANSFER + deep promo in Africa',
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
    label: 'Test morning Standard order',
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
    <div>
      <section className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#D8D2C5]">
        <div className="lg:col-span-7">
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-[#1F1E1C] text-balance">
            Test an Order Against Playwell’s Five Pre-Dispatch Rules
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base sm:text-[17px] leading-[1.6] text-[#57534E] max-w-[65ch]">
            Adjust order timing, shipping tier, promo discount, and payment method to inspect how
            pre-flight checks prevent SLA misses, margin erosion, and unverified warehouse picking.
          </p>
        </div>
      </section>

      <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] mb-2.5">
              Quick Test Cases
            </div>
            <div className="flex flex-col gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setInput(p.input)}
                  className="text-left px-3.5 py-2.5 text-xs font-medium bg-[#EDE9DF] border border-[#D8D2C5] text-[#1F1E1C] rounded-[2px] hover:border-[#C85A32] hover:text-[#C85A32] transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <section className="bg-[#F8F6F1] border border-[#D8D2C5] rounded-[2px] p-6 space-y-5">
            <h2 className="font-editorial text-2xl text-[#1F1E1C] pb-3 border-b border-[#D8D2C5]">
              Order &amp; Campaign Inputs
            </h2>

            <div>
              <label
                htmlFor="sim-category"
                className="block text-xs font-semibold text-[#57534E] mb-1.5"
              >
                1. Product Category
              </label>
              <select
                id="sim-category"
                value={input.category}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, category: e.target.value as SimulatorCategory }))
                }
                className="w-full bg-[#EDE9DF]/60 border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
              >
                {SIMULATOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} {cat === 'Cameras' ? '(61.21% High-Risk SLA)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-market"
                className="block text-xs font-semibold text-[#57534E] mb-1.5"
              >
                2. Market Corridor
              </label>
              <select
                id="sim-market"
                value={input.market}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, market: e.target.value as MarketName }))
                }
                className="w-full bg-[#EDE9DF]/60 border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
              >
                {MARKETS.map((m) => (
                  <option key={m} value={m}>
                    {m} {m === 'Africa' ? '(High-Latency Corridor)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-mode"
                className="block text-xs font-semibold text-[#57534E] mb-1.5"
              >
                3. Shipping Mode
              </label>
              <select
                id="sim-mode"
                value={input.shippingMode}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, shippingMode: e.target.value as ShippingModeName }))
                }
                className="w-full bg-[#EDE9DF]/60 border border-[#D8D2C5] text-[#1F1E1C] text-sm rounded-[2px] px-3 py-2 focus:outline-none focus:border-[#C85A32]"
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
                <label htmlFor="sim-hour" className="font-semibold text-[#57534E]">
                  4. Order Hour
                </label>
                <span className="font-mono tabular-nums text-[#1F1E1C] font-semibold">
                  {String(input.orderHour).padStart(2, '0')}:00{' '}
                  <span className={input.orderHour >= 12 ? 'text-[#C85A32]' : 'text-[#2E5339]'}>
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
                className="w-full accent-[#C85A32] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#57534E] mt-1">
                <span>00:00</span>
                <span className="text-[#A66E29]">12:00 Cutoff</span>
                <span>23:00</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="sim-discount" className="font-semibold text-[#57534E]">
                  5. Discount %
                </label>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    input.discountPct > 18 ? 'text-[#C85A32]' : 'text-[#1F1E1C]'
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
                className="w-full accent-[#C85A32] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#57534E] mt-1">
                <span>0%</span>
                <span className="text-[#A66E29]">15% Cap</span>
                <span>25%</span>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#57534E] mb-1.5">
                6. Payment Method
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {PAYMENT_METHODS.map((method) => {
                  const active = input.paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setInput((prev) => ({ ...prev, paymentMethod: method }))}
                      className={`py-2 px-1 text-xs font-mono font-medium rounded-[2px] border transition-colors cursor-pointer ${
                        active
                          ? method === 'TRANSFER'
                            ? 'bg-[#C85A32] border-[#C85A32] text-[#F8F6F1]'
                            : 'bg-[#2E5339] border-[#2E5339] text-[#F8F6F1]'
                          : 'bg-[#EDE9DF]/60 border-[#D8D2C5] text-[#1F1E1C] hover:border-[#C85A32]'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="sim-value" className="font-semibold text-[#57534E]">
                  7. Order Value (USD)
                </label>
                <span className="font-mono tabular-nums text-[#1F1E1C] font-semibold">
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
                className="w-full accent-[#C85A32] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#57534E] mt-1">
                <span>$50</span>
                <span className="text-[#A66E29]">$250 Hold Gate</span>
                <span>$1,500</span>
              </div>
            </div>
          </section>
        </aside>

        <div className="lg:col-span-7 space-y-10">
          <div
            data-capture="sim-comparison"
            className="grid grid-cols-1 md:grid-cols-2 border border-[#D8D2C5] rounded-[2px] divide-y md:divide-y-0 md:divide-x divide-[#D8D2C5]"
          >
            <article className="bg-[#F8F6F1] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#D8D2C5]">
                  <h2 className="font-editorial text-2xl text-[#1F1E1C]">
                    Un-Gated Checkout
                  </h2>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      outcome.legacy.riskStatus === 'NOMINAL'
                        ? 'text-[#2E5339]'
                        : outcome.legacy.riskStatus === 'WATCH STATUS'
                        ? 'text-[#A66E29]'
                        : 'text-[#C85A32]'
                    }`}
                  >
                    {outcome.legacy.riskStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-6 py-5 border-b border-[#D8D2C5]">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      SLA Breach Risk
                    </div>
                    <div
                      className={`font-editorial text-[42px] leading-none tabular-nums mt-2 ${
                        outcome.legacy.slaBreachRiskPct >= 50
                          ? 'text-[#C85A32]'
                          : outcome.legacy.slaBreachRiskPct >= 40
                          ? 'text-[#A66E29]'
                          : 'text-[#2E5339]'
                      }`}
                    >
                      {outcome.legacy.slaBreachRiskPct.toFixed(1)}%
                    </div>
                    <div className="text-xs text-[#57534E] font-mono tabular-nums mt-2">
                      {outcome.legacy.promisedSlaDays.toFixed(1)}d promised vs{' '}
                      {outcome.legacy.expectedActualDays.toFixed(2)}d actual
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      Unit Margin
                    </div>
                    <div
                      className={`font-editorial text-[42px] leading-none tabular-nums mt-2 ${
                        outcome.legacy.netMarginDollar < 0
                          ? 'text-[#C85A32]'
                          : outcome.legacy.netMarginPct < 3
                          ? 'text-[#A66E29]'
                          : 'text-[#1F1E1C]'
                      }`}
                    >
                      {outcome.legacy.netMarginDollar < 0
                        ? `-$${Math.abs(outcome.legacy.netMarginDollar).toFixed(2)}`
                        : `$${outcome.legacy.netMarginDollar.toFixed(2)}`}
                    </div>
                    <div className="text-xs text-[#57534E] font-mono tabular-nums mt-2">
                      {outcome.legacy.netMarginPct.toFixed(2)}% unit margin
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E] mb-1">
                  Warehouse Outcome
                </div>
                <p className="text-sm text-[#1F1E1C] leading-relaxed">
                  {outcome.legacy.operationalAction}
                </p>
              </div>
            </article>

            <article className="bg-[#EDE9DF]/65 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#D8D2C5]">
                  <h2 className="font-editorial text-2xl text-[#1F1E1C]">
                    Guardrail-Checked Outcome
                  </h2>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      outcome.pcge.approvalStatus === 'APPROVED'
                        ? 'text-[#2E5339]'
                        : outcome.pcge.approvalStatus === 'GUARDRAIL ADJUSTED'
                        ? 'text-[#A66E29]'
                        : 'text-[#C85A32]'
                    }`}
                  >
                    {outcome.pcge.approvalStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-6 py-5 border-b border-[#D8D2C5]">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      Checked Breach Risk
                    </div>
                    <div className="font-editorial text-[42px] leading-none tabular-nums text-[#2E5339] mt-2">
                      {outcome.pcge.slaBreachRiskPct.toFixed(1)}%
                    </div>
                    <div className="text-xs text-[#57534E] font-mono tabular-nums mt-2 truncate">
                      {outcome.pcge.effectiveSlaLabel}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      Protected Margin
                    </div>
                    <div className="font-editorial text-[42px] leading-none tabular-nums text-[#2E5339] mt-2">
                      ${outcome.pcge.netMarginDollar.toFixed(2)}
                    </div>
                    <div className="text-xs text-[#57534E] font-mono tabular-nums mt-2">
                      {outcome.pcge.netMarginPct.toFixed(2)}% margin
                      {outcome.pcge.marginProtectedDollar > 0 && (
                        <span className="text-[#2E5339] font-semibold">
                          {' '}
                          (+${outcome.pcge.marginProtectedDollar.toFixed(2)} saved)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E] mb-1">
                  Guardrail Action
                </div>
                <p className="text-sm text-[#1F1E1C] leading-relaxed">
                  {outcome.pcge.operationalAction}
                </p>
              </div>
            </article>
          </div>

          <section className="border-t border-[#D8D2C5] pt-8">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#D8D2C5]">
              <h3 className="font-editorial text-2xl text-[#1F1E1C]">
                Triggered Rules Audit
              </h3>
              <span className="text-xs font-mono tabular-nums text-[#57534E]">
                {outcome.pcge.triggeredRules.length} of 5 rules triggered
              </span>
            </div>

            {outcome.pcge.triggeredRules.length === 0 ? (
              <div className="py-6 border-b border-[#D8D2C5]">
                <div className="text-sm font-semibold text-[#2E5339]">
                  All 5 Checks Passed — Cleared for Immediate Dispatch
                </div>
                <p className="text-sm text-[#57534E] mt-1 max-w-[65ch]">
                  No afternoon cutoff conflict, express promise distortion, margin floor violation,
                  TRANSFER risk, or corridor throttle detected for this order.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#D8D2C5]">
                {outcome.pcge.triggeredRules.map((rule) => {
                  const accentClass =
                    rule.severity === 'blocked' ? 'text-[#C85A32]' : 'text-[#A66E29]';
                  return (
                    <div key={rule.ruleId} className="py-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-base font-semibold text-[#1F1E1C]">
                          {rule.ruleId} — {rule.ruleName}
                        </span>
                        <span className={`text-xs font-mono font-semibold ${accentClass}`}>
                          {rule.badgeText}
                        </span>
                      </div>
                      <p className="text-sm text-[#1F1E1C] mt-2 max-w-[65ch]">
                        {rule.actionSummary}
                      </p>
                      <p className="text-xs text-[#57534E] mt-1.5 max-w-[65ch]">
                        Historical Basis: {rule.rationale}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            data-capture="sim-webhook"
            className="border-t border-[#D8D2C5] pt-8"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-editorial text-2xl text-[#1F1E1C]">
                Pre-Dispatch Webhook Payload
              </h3>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#EDE9DF] border border-[#D8D2C5] text-[#1F1E1C] rounded-[2px] hover:border-[#C85A32] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2E5339]" />
                    Copied JSON
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                    Copy webhook JSON
                  </>
                )}
              </button>
            </div>
            <pre className="bg-[#EDE9DF] border border-[#D8D2C5] rounded-[2px] p-5 text-xs font-mono text-[#1F1E1C] overflow-x-auto leading-relaxed">
              {formattedJson}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
};
