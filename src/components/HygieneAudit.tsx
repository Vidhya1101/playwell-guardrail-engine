import React, { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { runPcgeSimulation, SimulatorCategory } from '../data/rulesEngine';
import { MarketName, PaymentMethodName, ShippingModeName } from '../data/groundTruth';

interface DataTrap {
  index: string;
  title: string;
  severity: 'Critical' | 'Structural' | 'Governance';
  symptom: string;
  rootCause: string;
  remediation: string;
  impactMetric: string;
}

const DATA_TRAPS: DataTrap[] = [
  {
    index: '01',
    title: 'Granularity Inflation (Order-Item vs. Order Level)',
    severity: 'Critical',
    symptom: '180,519 raw rows repeat Order IDs up to 5 times for multi-item baskets.',
    rootCause:
      'Naive row-level aggregation double-counts delivery status and late rates on multi-SKU orders.',
    remediation:
      'Deduplicated by unique Order Id into 65,752 distinct orders (62,897 active fulfillable; 2,855 excluded Canceled/Fraud) while keeping 172,765 active rows strictly for SKU margin math.',
    impactMetric: '180,519 rows -> 65,752 unique orders',
  },
  {
    index: '02',
    title: 'Corrupted Strings & Symbolic Placeholders Recovered',
    severity: 'Structural',
    symptom:
      '4 casing/spelling variants of Standard Class, "$" prefixes in Sales, "###??@@" in scheduled days, and 9 corrupted labels under Department Id 4.',
    rootCause:
      'Controlled competition data-quality injections across transactional text and numeric fields.',
    remediation:
      'Normalized 107,752 Standard Class item rows, stripped "$" from 14,442 Sales strings, deterministically reconstructed 128 "###??@@" scheduled rows from Shipping Mode, and restored canonical Category, Department, Product, and Customer Segment labels.',
    impactMetric: '100% valid records kept (122,322+ fixes)',
  },
  {
    index: '03',
    title: 'Mixed Date-Format Trap (DD/MM/YYYY vs. MM/DD/YYYY)',
    severity: 'Structural',
    symptom:
      'Shipping dates mix DD/MM/YYYY strings and encode Jan 2–12, 2018 as 2/1/2018–12/1/2018.',
    rootCause:
      'Inconsistent locale parsing turns January 2018 records into February–December 2018 phantom delays.',
    remediation:
      'Normalized locale parsing explicitly and anchored cycle-time audit on validated integer field "Days for shipping (real)" rather than raw date subtraction.',
    impactMetric: 'Jan 2–12, 2018 date inversion prevented',
  },
  {
    index: '04',
    title: 'Synthetic Decoy Columns Rejected via Correlation Audit',
    severity: 'Critical',
    symptom: '4 tempting predictive/demographic fields appear pre-scored in the schema.',
    rootCause: 'Zero-signal synthetic decoys injected to penalize blind feature inclusion.',
    remediation:
      'Audited Pearson correlation against Late_delivery_risk: Delivery_Risk_Probability (r = -0.0022), Product_Market_Fit_Index (r = -0.0052), Customer_Lifetime_Value_Predicted (r = +0.0009), and Zodiac Sign (uniform 54.2%–55.3% late rate). Excluded 100% from dispatch rules.',
    impactMetric: '|r| <= 0.0052 (zero predictive validity)',
  },
  {
    index: '05',
    title: 'PII & High-Null Column Pruning',
    severity: 'Governance',
    symptom: 'Masked PII columns plus 100%-null Product Description and 86.2%-null Order Zipcode.',
    rootCause: 'Legacy export fields without analytical utility or compliance clearance.',
    remediation:
      'Pruned Customer Email, Password, Street, and Names alongside Product Description (100% null) and Order Zipcode (86.2% null) to enforce data minimization.',
    impactMetric: 'Zero PII retained in BI or rules engine',
  },
];

const DECOY_CORRELATIONS = [
  {
    field: 'Delivery_Risk_Probability',
    testType: 'Pearson r vs Late_delivery_risk',
    stat: 'r = -0.0022',
    verdict: 'Rejected (Noise)',
  },
  {
    field: 'Product_Market_Fit_Index',
    testType: 'Pearson r vs Late_delivery_risk',
    stat: 'r = -0.0052',
    verdict: 'Rejected (Noise)',
  },
  {
    field: 'Customer_Lifetime_Value_Predicted',
    testType: 'Pearson r vs Late_delivery_risk',
    stat: 'r = +0.0009',
    verdict: 'Rejected (Noise)',
  },
  {
    field: 'Zodiac Sign',
    testType: 'Group Late Rate Spread',
    stat: '54.2%–55.3% flat',
    verdict: 'Rejected (Uniform)',
  },
];

const ANALYTICAL_BOUNDARIES = [
  {
    title: 'No Live Warehouse Inventory Feeds',
    detail:
      'Competition files record historical stock status (0/1) at order creation without real-time warehouse bin depth or replenishment lead times.',
  },
  {
    title: 'No Verified Carrier Rate Cards',
    detail:
      'Actual 3PL freight invoices and dimensional surcharge schedules are absent; mode-switching cost neutrality is modeled as a bounded operational assumption.',
  },
  {
    title: 'No Direct NPS or CSAT Survey Scores',
    detail:
      'Churn and NPS pressure are inferred from SLA miss exposure (57.31% late rate) rather than linked to survey timestamps.',
  },
  {
    title: 'No Reliable Visitor-to-Order Clickstream Link',
    detail:
      'Product Image URLs cannot substantiate web funnel conversion attribution; financial recovery ($750K–$1.25M) is explicitly framed as bounded scenario modeling.',
  },
];

interface ParsedSliceRow {
  orderId: string;
  category: string;
  market: string;
  shippingMode: string;
  orderHour: number;
  discountPct: number;
  paymentMethod: string;
  orderValue: number;
  trapsDetected: string[];
  guardrailActions: string[];
}

interface SliceAuditResult {
  fileName: string;
  rawRowCount: number;
  uniqueOrderCount: number;
  trapsFlaggedCount: number;
  rows: ParsedSliceRow[];
}

const SAMPLE_DIRTY_CSV = `Order Id,Category Name,Market,Shipping Mode,Days for shipment (scheduled),Order Hour,Order Item Discount Rate,Type,Sales,Shipping date (DateOrders),Delivery_Risk_Probability
1001,Cameras,Europe,Same Day,0,15,0.14,DEBIT,$620.00,12/1/2018,0.89
1001,Cameras,Europe,Same Day,0,15,0.14,DEBIT,$620.00,12/1/2018,0.89
1002,Fishing,Africa,standard class,###??@@,10,0.24,TRANSFER,$850.00,18/05/2017,0.12
1003,Cleats,LATAM,First Class,1,9,0.08,PAYMENT,340.50,02/01/2018,0.44
1004,Camping & Hiking,USCA,Second Class,2,18,0.20,TRANSFER,$410.00,22/11/2017,0.77
1005,Women's Apparel,Pacific Asia,Standard Class,4,8,0.05,CASH,195.00,04/06/2017,0.31
1006,Cameras,Africa,Standard  Class,###??@@,16,0.22,TRANSFER,$980.00,29/09/2017,0.91
1007,Cardio Equipment,Europe,Same Day,0,14,0.12,DEBIT,$450.00,08/01/2018,0.18`;

function normalizeCategory(raw: string): SimulatorCategory {
  const lower = raw.toLowerCase();
  if (lower.includes('camera')) return 'Cameras';
  if (lower.includes('cleat')) return 'Cleats';
  if (lower.includes('camp')) return 'Camping & Hiking';
  if (lower.includes('cardio')) return 'Cardio Equipment';
  if (lower.includes('women')) return "Women's Apparel";
  return 'Fishing';
}

function normalizeMarket(raw: string): MarketName {
  const lower = raw.toLowerCase();
  if (lower.includes('africa')) return 'Africa';
  if (lower.includes('latam')) return 'LATAM';
  if (lower.includes('pacific')) return 'Pacific Asia';
  if (lower.includes('usca')) return 'USCA';
  return 'Europe';
}

function normalizeMode(raw: string): { canonical: ShippingModeName; wasCorrupted: boolean } {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (lower.includes('same')) return { canonical: 'Same Day', wasCorrupted: trimmed !== 'Same Day' };
  if (lower.includes('first')) return { canonical: 'First Class', wasCorrupted: trimmed !== 'First Class' };
  if (lower.includes('second')) return { canonical: 'Second Class', wasCorrupted: trimmed !== 'Second Class' };
  return { canonical: 'Standard Class', wasCorrupted: trimmed !== 'Standard Class' };
}

function normalizePayment(raw: string): PaymentMethodName {
  const upper = raw.trim().toUpperCase();
  if (upper === 'TRANSFER' || upper === 'CASH' || upper === 'PAYMENT' || upper === 'DEBIT') {
    return upper;
  }
  return 'DEBIT';
}

function parseSliceText(fileName: string, content: string): SliceAuditResult {
  const trimmed = content.trim();
  let records: Record<string, string>[] = [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    records = arr.slice(0, 200).map((item) => {
      const out: Record<string, string> = {};
      Object.entries(item as Record<string, unknown>).forEach(([k, v]) => {
        out[k] = String(v ?? '');
      });
      return out;
    });
  } else {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('CSV must include a header row and at least one data row.');
    }
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    records = lines.slice(1, 201).map((line) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const rec: Record<string, string> = {};
      headers.forEach((h, idx) => {
        rec[h] = cols[idx] ?? '';
      });
      return rec;
    });
  }

  const seenOrders = new Set<string>();
  let trapsFlaggedCount = 0;

  const rows: ParsedSliceRow[] = records.map((rec, idx) => {
    const trapsDetected: string[] = [];
    const orderId = rec['Order Id'] || rec['order_id'] || `ROW-${idx + 1}`;
    if (seenOrders.has(orderId)) {
      trapsDetected.push('Trap 1: Duplicate Order Id (Item-level repetition)');
    }
    seenOrders.add(orderId);

    const rawMode = rec['Shipping Mode'] || rec['shipping_mode'] || 'Standard Class';
    const modeInfo = normalizeMode(rawMode);
    if (modeInfo.wasCorrupted) {
      trapsDetected.push(`Trap 2: Corrupted Shipping Mode ("${rawMode}")`);
    }

    const rawSales = rec['Sales'] || rec['Order Value'] || rec['sales'] || '250';
    if (rawSales.includes('$')) {
      trapsDetected.push(`Trap 2: Currency "$" string in Sales (${rawSales})`);
    }
    const cleanSales = Number(rawSales.replace(/[^0-9.-]/g, '')) || 250;

    const rawSched = rec['Days for shipment (scheduled)'] || '';
    if (rawSched.includes('#') || rawSched.includes('?') || rawSched.includes('@')) {
      trapsDetected.push(`Trap 2: Symbolic scheduled days ("${rawSched}")`);
    }

    const rawShipDate = rec['Shipping date (DateOrders)'] || '';
    const ddmmyyyyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(rawShipDate);
    if (ddmmyyyyMatch && Number(ddmmyyyyMatch[1]) > 12) {
      trapsDetected.push(`Trap 3: DD/MM/YYYY date string (${rawShipDate})`);
    }

    if (
      'Delivery_Risk_Probability' in rec ||
      'Product_Market_Fit_Index' in rec ||
      'Customer_Lifetime_Value_Predicted' in rec ||
      'Zodiac Sign' in rec
    ) {
      trapsDetected.push('Trap 4: Synthetic decoy column detected & pruned');
    }

    trapsFlaggedCount += trapsDetected.length;

    const category = normalizeCategory(rec['Category Name'] || rec['category'] || 'Fishing');
    const market = normalizeMarket(rec['Market'] || rec['market'] || 'Europe');
    const paymentMethod = normalizePayment(rec['Type'] || rec['payment_method'] || 'DEBIT');
    const orderHour = Math.min(
      23,
      Math.max(0, Number(rec['Order Hour'] || rec['order_hour'] || 14) || 14)
    );
    const rawDisc = Number(rec['Order Item Discount Rate'] || rec['discount_rate'] || 0.1);
    const discountPct = rawDisc <= 1 ? Math.round(rawDisc * 100) : Math.round(rawDisc);

    const simResult = runPcgeSimulation({
      category,
      market,
      shippingMode: modeInfo.canonical,
      orderHour,
      discountPct,
      paymentMethod,
      orderValue: cleanSales,
    });

    return {
      orderId,
      category,
      market,
      shippingMode: modeInfo.canonical,
      orderHour,
      discountPct,
      paymentMethod,
      orderValue: cleanSales,
      trapsDetected,
      guardrailActions:
        simResult.pcge.triggeredRules.length > 0
          ? simResult.pcge.triggeredRules.map((r) => `${r.ruleId}: ${r.badgeText}`)
          : ['APPROVED: Clean Release'],
    };
  });

  return {
    fileName,
    rawRowCount: records.length,
    uniqueOrderCount: seenOrders.size,
    trapsFlaggedCount,
    rows,
  };
}

export const HygieneAudit: React.FC = () => {
  const [sliceAudit, setSliceAudit] = useState<SliceAuditResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const text = await file.text();
      const parsed = parseSliceText(file.name, text);
      setSliceAudit(parsed);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to parse uploaded CSV/JSON slice.'
      );
    }
    e.target.value = '';
  };

  const loadSampleSlice = () => {
    setUploadError(null);
    setSliceAudit(parseSliceText('sample_dirty_slice_8rows.csv', SAMPLE_DIRTY_CSV));
  };

  return (
    <div>
      <section className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#D8D2C5]">
        <div className="lg:col-span-7">
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-[#1F1E1C] text-balance">
            How We Cleaned 180,519 Raw Rows Before Building a Single Chart
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base sm:text-[17px] leading-[1.6] text-[#57534E] max-w-[65ch]">
            Every calculation rests on verified order-level deduplication, symbol recovery, locale
            date repair, correlation screening against synthetic decoys, and strict PII minimization.
          </p>
        </div>
      </section>

      <section data-capture="hygiene-traps" className="py-12 border-b border-[#D8D2C5]">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-[#D8D2C5]">
          <h2 className="font-editorial text-3xl text-[#1F1E1C]">
            Five Data Traps Resolved
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#2E5339] font-semibold">
            100% Valid Records Audited
          </span>
        </div>

        <div className="divide-y divide-[#D8D2C5]">
          {DATA_TRAPS.map((trap) => (
            <article
              key={trap.index}
              className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-4 space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="font-editorial text-3xl text-[#C85A32]">{trap.index}</span>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      trap.severity === 'Critical'
                        ? 'text-[#C85A32]'
                        : trap.severity === 'Structural'
                        ? 'text-[#A66E29]'
                        : 'text-[#2E5339]'
                    }`}
                  >
                    {trap.severity}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#1F1E1C] leading-snug">
                  {trap.title}
                </h3>
                <div className="text-xs font-mono tabular-nums text-[#2E5339] font-medium pt-1">
                  {trap.impactMetric}
                </div>
              </div>

              <dl className="lg:col-span-8 space-y-3 text-sm max-w-[65ch]">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]">
                    Observed Anomaly
                  </dt>
                  <dd className="text-[#1F1E1C] mt-0.5 leading-relaxed">{trap.symptom}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]">
                    Analytical Risk
                  </dt>
                  <dd className="text-[#57534E] mt-0.5 leading-relaxed">{trap.rootCause}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E5339]">
                    Cleaning Action
                  </dt>
                  <dd className="text-[#1F1E1C] mt-0.5 leading-relaxed">{trap.remediation}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="py-12 border-b border-[#D8D2C5] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <h2 className="font-editorial text-3xl text-[#1F1E1C]">
            Statistical Proof: Four Decoy Columns Rejected
          </h2>
          <p className="text-sm text-[#57534E] mt-3 max-w-[65ch] leading-relaxed">
            Empirical correlation checks against{' '}
            <span className="font-mono text-[#1F1E1C]">Late_delivery_risk</span> confirm these four
            fields carry zero predictive signal and were excluded completely from dispatch rules.
          </p>
        </div>

        <div className="lg:col-span-8 overflow-x-auto border border-[#D8D2C5] rounded-[2px] bg-[#F8F6F1]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#EDE9DF] border-b border-[#D8D2C5] text-[11px] uppercase tracking-[0.08em] font-semibold text-[#57534E]">
                <th className="py-3 px-4">Schema Column</th>
                <th className="py-3 px-3">Audit Method</th>
                <th className="py-3 px-3 text-right">Measured Signal</th>
                <th className="py-3 px-4 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D2C5]">
              {DECOY_CORRELATIONS.map((row) => (
                <tr key={row.field}>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#1F1E1C]">{row.field}</td>
                  <td className="py-3.5 px-3 text-xs text-[#57534E]">{row.testType}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-xs text-[#A66E29] font-semibold">
                    {row.stat}
                  </td>
                  <td className="py-3.5 px-4 text-right text-xs font-semibold text-[#C85A32]">
                    {row.verdict}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="py-12 border-b border-[#D8D2C5]">
        <div className="pb-6">
          <h2 className="font-editorial text-3xl text-[#1F1E1C]">
            Explicit Analytical Boundaries
          </h2>
          <p className="text-sm text-[#57534E] mt-2 max-w-[65ch]">
            No unsupported conversion claims or unverified carrier discounts are assumed. Bounded
            scenario ranges ($750K–$1.25M) stay constrained by four dataset limits:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border border-[#D8D2C5] rounded-[2px] bg-[#EDE9DF]/50 divide-y md:divide-y-0 md:divide-x divide-[#D8D2C5]">
          <div className="divide-y divide-[#D8D2C5]">
            {ANALYTICAL_BOUNDARIES.slice(0, 2).map((b) => (
              <div key={b.title} className="p-6">
                <h3 className="text-base font-semibold text-[#1F1E1C]">{b.title}</h3>
                <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed max-w-[65ch]">
                  {b.detail}
                </p>
              </div>
            ))}
          </div>
          <div className="divide-y divide-[#D8D2C5]">
            {ANALYTICAL_BOUNDARIES.slice(2, 4).map((b) => (
              <div key={b.title} className="p-6">
                <h3 className="text-base font-semibold text-[#1F1E1C]">{b.title}</h3>
                <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed max-w-[65ch]">
                  {b.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[#D8D2C5]">
          <div>
            <h2 className="font-editorial text-3xl text-[#1F1E1C]">
              Live 8-Row Dirty Slice Validator
            </h2>
            <p className="text-sm text-[#57534E] mt-1.5 max-w-[65ch]">
              Test automatic trap detection and pre-dispatch rule evaluation on an 8-row sample or
              your own CSV/JSON slice (up to 200 rows).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={loadSampleSlice}
              className="px-4 py-2 text-xs font-medium bg-[#EDE9DF] border border-[#D8D2C5] text-[#1F1E1C] rounded-[2px] hover:border-[#C85A32] transition-colors cursor-pointer whitespace-nowrap"
            >
              Inspect 8-row dirty sample
            </button>

            <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C85A32] text-[#F8F6F1] rounded-[2px] hover:bg-[#B04C27] transition-colors cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              Upload CSV or JSON slice
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {sliceAudit && (
              <button
                type="button"
                onClick={() => setSliceAudit(null)}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#C85A32] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 bg-[#EDE9DF] border border-[#C85A32] rounded-[2px] p-3 text-xs text-[#C85A32]">
            {uploadError}
          </div>
        )}

        {!sliceAudit ? (
          <div className="mt-6 bg-[#EDE9DF]/50 border border-[#D8D2C5] rounded-[2px] p-8 text-center">
            <p className="text-sm text-[#1F1E1C] font-medium">No slice loaded yet</p>
            <p className="text-xs text-[#57534E] mt-1.5">
              Click &ldquo;Inspect 8-row dirty sample&rdquo; to inspect how duplicate Order IDs,
              corrupted Shipping Modes, &ldquo;$&rdquo; prefixes, &ldquo;###??@@&rdquo; placeholders,
              and decoy fields are flagged and routed.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#D8D2C5] rounded-[2px] bg-[#F8F6F1] divide-y sm:divide-y-0 sm:divide-x divide-[#D8D2C5]">
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                  Loaded File
                </div>
                <div className="text-sm font-mono text-[#1F1E1C] mt-1 truncate">
                  {sliceAudit.fileName}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                  Raw Rows Parsed
                </div>
                <div className="text-xl font-mono tabular-nums font-semibold text-[#1F1E1C] mt-1">
                  {sliceAudit.rawRowCount}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                  Deduplicated Orders
                </div>
                <div className="text-xl font-mono tabular-nums font-semibold text-[#2E5339] mt-1">
                  {sliceAudit.uniqueOrderCount}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                  Traps Flagged
                </div>
                <div className="text-xl font-mono tabular-nums font-semibold text-[#C85A32] mt-1">
                  {sliceAudit.trapsFlaggedCount}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#D8D2C5] rounded-[2px] bg-[#F8F6F1]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#EDE9DF] border-b border-[#D8D2C5] text-[11px] uppercase tracking-[0.08em] font-semibold text-[#57534E]">
                    <th className="py-3 px-4">Order Id</th>
                    <th className="py-3 px-3">Normalized Context</th>
                    <th className="py-3 px-3 text-right">Value</th>
                    <th className="py-3 px-3">Traps Detected</th>
                    <th className="py-3 px-4">Guardrail Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D2C5]">
                  {sliceAudit.rows.map((r, idx) => (
                    <tr key={`${r.orderId}-${idx}`} className="hover:bg-[#EDE9DF]/60">
                      <td className="py-3 px-4 font-mono tabular-nums text-[#1F1E1C] font-medium">
                        {r.orderId}
                      </td>
                      <td className="py-3 px-3 text-[#57534E]">
                        {r.category} · {r.market} · {r.shippingMode} (
                        {String(r.orderHour).padStart(2, '0')}:00) · {r.paymentMethod}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#1F1E1C]">
                        ${r.orderValue.toFixed(0)}
                      </td>
                      <td className="py-3 px-3 text-[#A66E29]">
                        {r.trapsDetected.length > 0
                          ? r.trapsDetected.join(' · ')
                          : 'Clean Row'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#2E5339]">
                        {r.guardrailActions.join(' | ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
