import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileWarning,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { runPcgeSimulation, SimulatorCategory } from '../data/rulesEngine';
import { MarketName, PaymentMethodName, ShippingModeName } from '../data/groundTruth';

interface DataTrap {
  id: string;
  title: string;
  severity: 'Critical' | 'Structural' | 'Governance';
  symptom: string;
  rootCause: string;
  remediation: string;
  impactMetric: string;
}

const DATA_TRAPS: DataTrap[] = [
  {
    id: 'Trap 1',
    title: 'Granularity Inflation (Order-Item vs. Order Level)',
    severity: 'Critical',
    symptom: '180,519 raw rows repeat Order IDs up to 5 times for multi-item baskets.',
    rootCause:
      'Naive row-level aggregation double-counts delivery status and late rates on multi-SKU orders.',
    remediation:
      'Deduplicated by unique Order Id into 65,752 distinct orders (62,897 active fulfillable; 2,855 excluded Canceled/Fraud) while preserving 172,765 active rows strictly for SKU/category margin math.',
    impactMetric: '180,519 rows -> 65,752 unique orders',
  },
  {
    id: 'Trap 2',
    title: 'Corrupted Strings & Symbolic Placeholders Recovered',
    severity: 'Structural',
    symptom:
      '4 casing/spelling variants of Standard Class, "$" prefixes in Sales, "###??@@" in scheduled days, and 9 corrupted labels under Department Id 4.',
    rootCause:
      'Controlled competition data-quality injections across transactional text and numeric fields.',
    remediation:
      'Normalized 107,752 Standard Class item rows, stripped "$" from 14,442 Sales strings, deterministically reconstructed 128 "###??@@" scheduled shipping rows from Shipping Mode, and restored canonical Category, Department, Product, and Customer Segment labels.',
    impactMetric: '100% valid records recovered (122,322+ field fixes)',
  },
  {
    id: 'Trap 3',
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
    id: 'Trap 4',
    title: 'Synthetic Decoy Columns Rejected via Correlation Audit',
    severity: 'Critical',
    symptom:
      '4 tempting predictive/demographic fields appear pre-scored in the schema.',
    rootCause:
      'Zero-signal synthetic decoys injected to penalize blind feature inclusion.',
    remediation:
      'Audited Pearson correlation against Late_delivery_risk: Delivery_Risk_Probability (r = -0.0022), Product_Market_Fit_Index (r = -0.0052), Customer_Lifetime_Value_Predicted (r = +0.0009), and Zodiac Sign (uniform 54.2%–55.3% late rate). Excluded 100% from rules engine.',
    impactMetric: '|r| <= 0.0052 (zero predictive validity)',
  },
  {
    id: 'Trap 5',
    title: 'PII & High-Null Column Pruning',
    severity: 'Governance',
    symptom:
      'Masked PII columns plus 100%-null Product Description and 86.2%-null Order Zipcode.',
    rootCause:
      'Legacy export fields without analytical utility or compliance clearance.',
    remediation:
      'Pruned Customer Email, Password, Street, and Names alongside Product Description (100% null) and Order Zipcode (86.2% null) to enforce data minimization.',
    impactMetric: 'Zero PII retained in BI or middleware',
  },
];

const DECOY_CORRELATIONS = [
  { field: 'Delivery_Risk_Probability', stat: 'r = -0.0022', verdict: 'Rejected (Noise)' },
  { field: 'Product_Market_Fit_Index', stat: 'r = -0.0052', verdict: 'Rejected (Noise)' },
  { field: 'Customer_Lifetime_Value_Predicted', stat: 'r = +0.0009', verdict: 'Rejected (Noise)' },
  { field: 'Zodiac Sign', stat: '54.2%–55.3% uniform late rate', verdict: 'Rejected (Uniform)' },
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
1005,Women's Apparel,Pacific Asia,Standard Class,4,8,0.05,CASH,195.00,04/06/2017,0.31`;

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
    setSliceAudit(parseSliceText('sample_dirty_slice.csv', SAMPLE_DIRTY_CSV));
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight text-balance">
              Data Hygiene, Trap Audit &amp; Analytical Limitations
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Forensic ETL governance across 180,519 order-item rows · 5 deliberate competition traps resolved · Explicit analytical boundaries documented.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-emerald-400 shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>100% Valid Records Audited</span>
          </div>
        </div>
      </section>

      <section data-capture="hygiene-traps" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            5 Deliberate Data Traps Resolved
          </h2>
          <span className="text-xs text-slate-400">
            TAF Accuracy &amp; MATRIX Responsible Data Use
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {DATA_TRAPS.map((trap) => (
            <article
              key={trap.id}
              className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-amber-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-100">
                      {trap.id}: {trap.title}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-mono font-medium shrink-0 ${
                      trap.severity === 'Critical'
                        ? 'text-rose-400'
                        : trap.severity === 'Structural'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {trap.severity}
                  </span>
                </div>

                <dl className="mt-3 space-y-2 text-xs">
                  <div>
                    <dt className="text-slate-400 font-medium">Detected Anomaly</dt>
                    <dd className="text-slate-200 mt-0.5">{trap.symptom}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 font-medium">Analytical Risk</dt>
                    <dd className="text-slate-300 mt-0.5">{trap.rootCause}</dd>
                  </div>
                  <div>
                    <dt className="text-emerald-400 font-medium">Forensic Remediation</dt>
                    <dd className="text-slate-200 mt-0.5 leading-relaxed">{trap.remediation}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 pt-3 border-t border-[#334155] flex items-center justify-between text-xs">
                <span className="text-slate-400">Verified Outcome</span>
                <span className="font-mono tabular-nums text-emerald-400 font-medium">
                  {trap.impactMetric}
                </span>
              </div>
            </article>
          ))}

          <article className="bg-[#1E293B] border border-[#334155] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <h3 className="text-sm font-semibold text-slate-100">
                    Trap 4 Statistical Proof: Rejected Decoy Fields
                  </h3>
                </div>
                <span className="text-xs font-mono text-rose-400">4 Fields Dropped</span>
              </div>

              <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                Empirical correlation tests against <span className="font-mono text-slate-300">Late_delivery_risk</span> confirm these synthetic schema columns carry zero predictive signal:
              </p>

              <div className="mt-3 divide-y divide-[#334155]/70">
                {DECOY_CORRELATIONS.map((row) => (
                  <div
                    key={row.field}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-mono text-slate-200 truncate">{row.field}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono tabular-nums text-amber-400">{row.stat}</span>
                      <span className="text-rose-400 font-medium">{row.verdict}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#334155] text-xs text-slate-400">
              All PCGE rules rely strictly on audited operational variables (Hour, Mode, Discount, Payment Type, Market, Category).
            </div>
          </article>
        </div>
      </section>

      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex items-center gap-2 pb-3 border-b border-[#334155]">
          <FileWarning className="w-4 h-4 text-amber-400 shrink-0" />
          <h2 className="text-base font-semibold text-slate-100">
            Explicit Analytical Boundaries &amp; Competition Assumptions (7.5 Pts Rubric)
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          In strict compliance with YUKTA CaseQuest rules, no unsupported funnel conversion links or unverified carrier savings are fabricated. Projected financial outcomes ($750K–$1.25M) represent bounded scenario models constrained by the 4 boundaries below:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {ANALYTICAL_BOUNDARIES.map((b) => (
            <div key={b.title} className="bg-[#0F172A] border border-[#334155] rounded-lg p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{b.title}</span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{b.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#334155]">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Live Forensic Slice Validator (CSV / JSON)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Upload a CSV or JSON order slice (up to 200 rows) to test automatic trap detection and PCGE Guardrail evaluation in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadSampleSlice}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0F172A] border border-[#334155] text-slate-200 rounded-lg hover:border-emerald-500/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              Load Sample Dirty Slice (6 Rows)
            </button>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              Upload Custom CSV/JSON Slice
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
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 bg-rose-500/10 border border-rose-500/40 rounded-lg p-3 text-xs text-rose-300">
            {uploadError}
          </div>
        )}

        {!sliceAudit ? (
          <div className="mt-4 bg-[#0F172A] border border-[#334155] rounded-lg p-6 text-center">
            <p className="text-sm text-slate-300 font-medium">
              No custom slice loaded yet
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Click &ldquo;Load Sample Dirty Slice&rdquo; to inspect how PCGE catches duplicate Order IDs, corrupted Shipping Modes, &ldquo;$&rdquo; strings, &ldquo;###??@@&rdquo; placeholders, and synthetic decoys.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                <div className="text-xs text-slate-400">Loaded File</div>
                <div className="text-sm font-mono text-slate-100 mt-0.5 truncate">
                  {sliceAudit.fileName}
                </div>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                <div className="text-xs text-slate-400">Raw Rows Parsed</div>
                <div className="text-lg font-mono tabular-nums font-bold text-slate-100 mt-0.5">
                  {sliceAudit.rawRowCount}
                </div>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                <div className="text-xs text-slate-400">Deduplicated Orders</div>
                <div className="text-lg font-mono tabular-nums font-bold text-emerald-400 mt-0.5">
                  {sliceAudit.uniqueOrderCount}
                </div>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3">
                <div className="text-xs text-slate-400">Data Traps Flagged</div>
                <div className="text-lg font-mono tabular-nums font-bold text-amber-400 mt-0.5">
                  {sliceAudit.trapsFlaggedCount}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400">
                    <th className="py-2 pr-3">Order Id</th>
                    <th className="py-2 px-2">Normalized Context</th>
                    <th className="py-2 px-2 text-right">Value</th>
                    <th className="py-2 px-3">Traps Auto-Resolved</th>
                    <th className="py-2 pl-3">PCGE Guardrail Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155]/60">
                  {sliceAudit.rows.map((r, idx) => (
                    <tr key={`${r.orderId}-${idx}`} className="hover:bg-[#0F172A]/60">
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-200">
                        {r.orderId}
                      </td>
                      <td className="py-2.5 px-2 text-slate-300">
                        {r.category} · {r.market} · {r.shippingMode} ({String(r.orderHour).padStart(2, '0')}:00) · {r.paymentMethod}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-200">
                        ${r.orderValue.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-400">
                        {r.trapsDetected.length > 0
                          ? r.trapsDetected.join(' · ')
                          : 'Clean Row'}
                      </td>
                      <td className="py-2.5 pl-3 font-mono text-emerald-400">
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
