import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  HelpCircle,
  Loader2,
  MessageSquare,
  Presentation,
} from 'lucide-react';

interface DeckSlide {
  slideNumber: number;
  kicker: string;
  title: string;
  headlineStat: string;
  headlineLabel: string;
  bullets: string[];
  visualCallouts: { label: string; value: string; tone: 'emerald' | 'amber' | 'rose' | 'neutral' }[];
  speakerNotes: string;
  qaPrompt: {
    question: string;
    defense: string;
  };
}

export const SLIDES: DeckSlide[] = [
  {
    slideNumber: 1,
    kicker: 'YUKTA 2026 | CaseQuest Round 2 · TAF & MATRIX Deliverable',
    title: 'Playwell Campaign Guardrail Engine (PCGE): Turning Fulfilment Reliability into Campaign ROI',
    headlineStat: '57.31% -> 23.8%',
    headlineLabel: 'Projected SLA Breach Reduction via 5 Pre-Flight Rules',
    bullets: [
      'Problem Paradox: Playwell plans an aggressive GMV acquisition push, yet 57.31% of active orders (36,048 of 62,897) miss promised delivery dates — risking CAC payback and NPS collapse.',
      'Root Cause Discovery: Late deliveries are not driven by seasonal volume surges; they are deterministic artifacts of broken checkout SLA promises, noon cutoff misses, and unverified TRANSFER payments.',
      'Solution Overview: PCGE is a lightweight, non-invasive webhook middleware that evaluates every order pre-WMS release across 5 explainable rules in <15ms — zero legacy ERP replacement required.',
      'Live Command Center: Full interactive BI dashboard, deterministic rule simulator, and forensic audit deployed with 100% ground-truth fidelity.',
    ],
    visualCallouts: [
      { label: 'Active Orders Audited', value: '62,897', tone: 'neutral' },
      { label: 'Current Late Rate', value: '57.31%', tone: 'rose' },
      { label: 'Profit Recovery Scenario', value: '+$750K–$1.25M', tone: 'emerald' },
      { label: 'Integration Window', value: '2 Weeks', tone: 'amber' },
    ],
    speakerNotes:
      'Open strong: Playwell does not have a warehouse capacity problem — it has a checkout promise and pre-flight governance problem. Every dollar spent acquiring customers into a 57.3% late delivery experience destroys lifetime value. PCGE fixes the decision layer before the order hits the warehouse floor.',
    qaPrompt: {
      question: 'Why build a rules-based middleware instead of training a black-box ML delay predictor?',
      defense:
        'Our correlation audit proved the pre-scored ML decoy columns had |r| <= 0.0052, whereas deterministic rules like the 12:00 PM Same-Day cliff (0% vs 100% late) and First Class 1.0d vs 2.0d gap (100% late) explain over half of all breaches with 100% auditability for operations teams.',
    },
  },
  {
    slideNumber: 2,
    kicker: 'Slide 02 · TAF Data Integrity & Governance',
    title: 'Data Hygiene & Scope: Forensic Cleaning Recovered 100% of Valid Records & Eliminated 4 Synthetic Traps',
    headlineStat: '180,519 -> 62,897',
    headlineLabel: 'Order-Item Rows Deduplicated to Active Fulfillable Orders',
    bullets: [
      'Trap 1 (Granularity Inflation): Separated 180,519 item rows into 65,752 unique orders (62,897 active fulfillable; 2,855 Canceled/Fraud excluded) so multi-item baskets never distort SLA rates.',
      'Trap 2 (Corrupted Strings): Normalized 107,752 Standard Class variants, stripped "$" from 14,442 Sales rows, reconstructed 128 "###??@@" scheduled rows, and repaired 9 corrupted labels under Dept ID 4.',
      'Trap 3 (Mixed Dates): Resolved DD/MM/YYYY vs MM/DD/YYYY inversions on Jan 2–12, 2018 records by anchoring cycle-time metrics on validated "Days for shipping (real)".',
      'Trap 4 & 5 (Decoy & PII Pruning): Rejected 4 zero-signal decoys (Delivery_Risk_Probability r=-0.0022, PMF Index r=-0.0052, CLV r=+0.0009, Zodiac Sign uniform 54.2%–55.3%) and pruned all masked PII & high-null columns.',
    ],
    visualCallouts: [
      { label: 'Unique Orders', value: '65,752', tone: 'neutral' },
      { label: 'Sales "$" Fixes', value: '14,442 rows', tone: 'amber' },
      { label: 'Decoy Correlation', value: '|r| <= 0.0052', tone: 'rose' },
      { label: 'Valid Records Kept', value: '100.0%', tone: 'emerald' },
    ],
    speakerNotes:
      'Highlight rigor before insights: Most teams blindly average 180,519 rows and double-count 5-item orders, or build features on Delivery_Risk_Probability and Zodiac Sign. We ran Pearson correlation audits and structural deduplication first so every KPI in this presentation is mathematically airtight.',
    qaPrompt: {
      question: 'How did you reconstruct the 128 corrupted "###??@@" scheduled shipping days without guessing?',
      defense:
        'Scheduled shipping days are a 1-to-1 deterministic lookup of Shipping Mode across all 180,391 clean rows (Same Day = 0d, First Class = 1d, Second Class = 2d, Standard Class = 4d), allowing 100% lossless deterministic recovery.',
    },
  },
  {
    slideNumber: 3,
    kicker: 'Slide 03 · Bottleneck Diagnosis I (Structural SLA Misalignment)',
    title: 'Bottleneck Diagnosis I: 57.3% Late Deliveries Stem from Checkout SLA Misalignment, Not Seasonal Volume',
    headlineStat: '53.83%',
    headlineLabel: 'Share of All Late Deliveries From First & Second Class Alone (19,405 / 36,048)',
    bullets: [
      'First Class Illusion (100.0% Late): All 9,602 First Class orders promised 1.0-day delivery, yet actual transit averaged exactly 2.00 days across all 5 global markets — guaranteed 100% SLA failure.',
      'Second Class Illusion (79.99% Late): Promised 2.0 days across 12,256 orders, but actual transit averaged 4.00 days — functionally identical to Standard Class (3.99 days actual, 39.88% late).',
      'Zero Multi-Year Drift: Active late rates remained flat at 57.17% (2015), 57.61% (2016), and 57.03% (2017), proving the issue is static promise calibration, not holiday peaks.',
      'High-Risk Corridors & Categories: Cameras suffer a 61.21% late rate (highest category) and Central Africa hits 60.04% late (highest region) — prime candidates for campaign spend throttling.',
    ],
    visualCallouts: [
      { label: 'First Class Late', value: '100.0% (2.00d)', tone: 'rose' },
      { label: 'Second Class Late', value: '79.99% (4.00d)', tone: 'rose' },
      { label: 'Standard Class Late', value: '39.88% (3.99d)', tone: 'emerald' },
      { label: '2015–2017 Flat Rate', value: '57.0%–57.6%', tone: 'amber' },
    ],
    speakerNotes:
      'Point directly to the Shipping Mode SLA Gap: Playwell is literally paying or positioning Express tiers that move at 2-day and 4-day speeds while telling customers 1 day and 2 days at checkout. Re-calibrating those two checkout promises alone eliminates over half of all perceived delivery failures.',
    qaPrompt: {
      question: 'Why does Standard Class have a 39.88% late rate when its actual mean (3.99d) matches its 4.0d schedule?',
      defense:
        'Because 3.99d is the mean of a right-skewed distribution (roughly 40% take 5–6 days while 60% arrive in 2–4 days). That variance confirms Standard Class behaves normally, whereas First Class and Second Class have systematic mean-to-promise offsets of +1.0d and +2.0d.',
    },
  },
  {
    slideNumber: 4,
    kicker: 'Slide 04 · Bottleneck Diagnosis II (Cutoff, Fraud & Margin Leakage)',
    title: 'Bottleneck Diagnosis II: Noon Cutoff Failures, TRANSFER Fraud ($1.57M), and -$2.49M Margin Leakage Threaten Ad Spend',
    headlineStat: '0% vs 100%',
    headlineLabel: 'Same-Day Late Rate Binary Cliff at 12:00 Noon Cutoff',
    bullets: [
      'Same-Day Binary Cliff: Across 3,407 Same-Day orders, 100.0% of pre-noon orders (1,759 orders, 00:00–11:59) arrived on time (0.00% late), while 100.0% of post-noon orders (1,648 orders, 12:00–23:59) missed SLA.',
      '100% Fraud & Cancel Concentration: Every single Canceled (1,367 orders · $744.4K) and Suspected Fraud (1,488 orders · $825.9K) order — $1.57M combined — occurred exclusively on TRANSFER payments (0.0% on DEBIT, PAYMENT, CASH).',
      'Deep-Discount Margin Erosion: While overall active margin is 12.00% ($3.81M net profit on $33.05M net sales), 13,293 negative-profit orders leaked -$2.49M due to unchecked promotional discounting.',
      'Campaign Threat: Launching paid acquisition without gating afternoon Same-Day promises, TRANSFER verification, and discount floors will amplify both churn and negative-margin orders.',
    ],
    visualCallouts: [
      { label: 'Pre-Noon Same-Day', value: '0.00% Late', tone: 'emerald' },
      { label: 'Post-Noon Same-Day', value: '100.0% Late', tone: 'rose' },
      { label: 'TRANSFER Excluded', value: '$1.57M (100%)', tone: 'rose' },
      { label: 'Negative-Profit Pool', value: '-$2.49M', tone: 'amber' },
    ],
    speakerNotes:
      'Three surgical operational findings: first, the Same-Day warehouse dispatch cutoff is noon, yet checkout sells Same-Day until 11:59 PM. Second, 100% of Playwell’s $1.57M fraud and cancellation waste sits inside TRANSFER orders. Third, -$2.49M is bleeding out of negative-margin orders.',
    qaPrompt: {
      question: 'Why not ban TRANSFER payments outright if 100% of fraud/cancellations happen there?',
      defense:
        'TRANSFER is a legitimate high-ticket payment rail for Corporate and international buyers. Instead of blocking conversion, PCGE Rule 4 inserts an instant bank-verification pre-hold for TRANSFER orders >$250 BEFORE warehouse pick/pack labor and shipping labels are incurred.',
    },
  },
  {
    slideNumber: 5,
    kicker: 'Slide 05 · MATRIX Proposed Solution & Decision Logic',
    title: 'Proposed Solution — Playwell Campaign Guardrail Engine: 5 Explainable Rules Balancing Marketing, Ops, Finance & Tech',
    headlineStat: '5 Rules',
    headlineLabel: 'Deterministic Pre-Flight Gates Executing Before WMS & Ad Spend',
    bullets: [
      'Rule 1 (Same-Day 11:30 AM Cutoff Gate): Auto-shifts post-cutoff Same-Day requests (>=12:00) to Next-Day / First Class, eliminating 100% of afternoon Same-Day SLA failures.',
      'Rule 2 (Express SLA Re-Calibration): Re-indexes First Class checkout promise to 2 Business Days and routes Second Class to validated 2-day carriers or re-labels as 3–4 Day Standard.',
      'Rule 3 (Unit Margin Floor Lock): Caps campaign discount at 15% whenever discount >18% or projected unit margin drops below 3.0%, halting negative-margin customer acquisition.',
      'Rule 4 (TRANSFER Fraud Pre-Hold) & Rule 5 (Campaign Ad-Spend Throttle): Holds TRANSFER orders >$250 pre-WMS picking and throttles paid ad spend on corridors >60% late (Cameras, Africa) until SLA <45%.',
    ],
    visualCallouts: [
      { label: 'R1: Cutoff Gate', value: '11:30 AM Shift', tone: 'emerald' },
      { label: 'R2: Express SLA', value: '2.0d / 3–4d Sync', tone: 'amber' },
      { label: 'R3: Margin Floor', value: '>= 3.0% Lock', tone: 'emerald' },
      { label: 'R4 & R5: Hold/Throttle', value: 'TRANSFER / >60% SLA', tone: 'rose' },
    ],
    speakerNotes:
      'Each rule resolves a cross-functional tension: Marketing wants high conversion and promo velocity; Ops needs realistic dispatch windows; Finance demands margin floors and zero fraud pick-waste. Because every rule is deterministic and explainable, business owners can audit or tune thresholds in minutes.',
    qaPrompt: {
      question: 'Could capping discounts at 15% (Rule 3) or throttling Africa/Cameras ads (Rule 5) hurt top-line GMV targets?',
      defense:
        'Unprofitable GMV is value-destructive: 13,293 orders currently generate -$2.49M in losses. Rule 5 reallocates paid ad budget away from 60%+ late corridors (Cameras, Africa) toward healthy corridors with higher repeat retention, maximizing net profitable GMV.',
    },
  },
  {
    slideNumber: 6,
    kicker: 'Slide 06 · MATRIX Technical Innovation & Architecture',
    title: 'Non-Invasive Architecture: Lightweight Webhook Middleware Integrates with Legacy Systems in 2 Weeks',
    headlineStat: '< 15 ms',
    headlineLabel: 'Stateless Pre-Flight API Evaluation Without ERP/WMS Rewrites',
    bullets: [
      'Zero Legacy Rip-and-Replace: Sits as a stateless REST/Webhook decision layer between Playwell’s Checkout/Ad Platform and legacy ERP/WMS.',
      'Checkout Pre-Flight Hook: Before order confirmation, Checkout POSTs cart context (Category, Market, Mode, Hour, Discount, Payment, Value) and receives enforced SLA promise & margin cap.',
      'WMS Release Gate: Validated orders pass to WMS pick queues; TRANSFER orders >$250 enter a lightweight verification hold queue until payment confirmation webhook fires.',
      'Marketing Spend Sync: Daily corridor SLA monitor aggregates OTD rates and pushes automated bid-throttle signals to paid ad campaigns whenever corridor SLA breaches >45%.',
    ],
    visualCallouts: [
      { label: 'Checkout -> PCGE', value: 'Pre-Flight JSON', tone: 'neutral' },
      { label: 'PCGE -> WMS', value: 'Pick Gate Release', tone: 'emerald' },
      { label: 'PCGE -> Ad API', value: 'Corridor Throttle', tone: 'amber' },
      { label: 'Deployment Model', value: 'Stateless Webhook', tone: 'neutral' },
    ],
    speakerNotes:
      'Remember the case’s core question: how to improve delivery reliability without creating another operational headache. By isolating decision logic inside a lightweight webhook microservice, legacy ERP and warehouse systems remain untouched while checkout and WMS receive clean, pre-validated payloads.',
    qaPrompt: {
      question: 'What happens if the PCGE webhook experiences downtime during peak campaign traffic?',
      defense:
        'PCGE runs behind a fail-safe circuit breaker with a 50ms timeout fallback to safe static defaults (11:30 AM cutoff table + 15% discount cap cached at the CDN/checkout edge), guaranteeing zero checkout outages.',
    },
  },
  {
    slideNumber: 7,
    kicker: 'Slide 07 · MATRIX Business Feasibility & Expected Impact',
    title: 'Quantified Business Impact: Conservative Scenario Projections (-33.5 pp SLA Breach Drop & +$750K–$1.25M Profit Recovery)',
    headlineStat: '-33.5 pp',
    headlineLabel: 'Projected Active Late Rate Drop (57.3% -> 23.8% Conservative Model)',
    bullets: [
      'SLA Breach Reduction (-33.5 pp): Eliminating afternoon Same-Day misses (1,648 orders) and recalibrating First/Second Class checkout promises (19,405 breaches) conservatively lowers perceived SLA breach rate from 57.31% to ~23.8%.',
      'Margin Leakage Recovery (+$450K–$750K): Enforcing Rule 3’s 15% discount cap & 3% unit margin floor recovers 18%–30% of the historical -$2.49M negative-profit pool.',
      'Fraud & Cancellation Prevention (+$300K–$500K): Pre-WMS holds on TRANSFER orders >$250 avoid wasted pick/pack handling and disputed fulfilment across the $1.57M high-risk cohort.',
      'Explicit Boundary Note: Figures represent bounded, auditable scenario ranges — not guaranteed carrier cost savings — because verified carrier rate cards and live NPS surveys are external to the dataset.',
    ],
    visualCallouts: [
      { label: 'SLA Breach Drop', value: '-33.5 pp', tone: 'emerald' },
      { label: 'Margin Floor Recovery', value: '+$450K–$750K', tone: 'emerald' },
      { label: 'TRANSFER Waste Saved', value: '+$300K–$500K', tone: 'amber' },
      { label: 'Total Bounded Impact', value: '+$750K–$1.25M', tone: 'emerald' },
    ],
    speakerNotes:
      'Judges penalize inflated, ungrounded ROI claims. Here, every dollar is explicitly bounded to historical pools observed in the audited dataset: 18%–30% recovery of the -$2.49M negative-profit pool plus operational waste avoidance on the $1.57M TRANSFER fraud/cancel pool.',
    qaPrompt: {
      question: 'Isn’t recalibrating First Class from 1 day to 2 days just moving the goalpost rather than speeding up shipping?',
      defense:
        'Customers judge reliability against the expectation set at checkout. Promising 1 day and delivering in 2 days yields 100% disappointment and churn; promising 2 days and delivering in 2.00 days yields reliable fulfilment — and frees Ops to negotiate true 1-day carrier SLAs where commercially viable.',
    },
  },
  {
    slideNumber: 8,
    kicker: 'Slide 08 · MATRIX Rollout, Risks & Responsible Governance',
    title: '6-Week Pilot Roadmap, Operational Risks & Responsible Data Governance',
    headlineStat: '6 Weeks',
    headlineLabel: 'Phased Shadow -> Canary -> Full Rollout With Human-in-the-Loop Override',
    bullets: [
      'Weeks 1–2 (Shadow Mode): Deploy PCGE webhook in read-only logging mode on USCA & Europe traffic; verify <15ms latency and audit rule triggers against live WMS actuals.',
      'Weeks 3–4 (Controlled A/B Pilot): Activate Rules 1–4 on 25% of Europe & USCA orders; track OTD compliance, checkout conversion delta, and TRANSFER hold clearance time.',
      'Weeks 5–6 (Scale & Rule 5 Calibration): Expand globally to LATAM, Pacific Asia, and Africa; enable Rule 5 ad-spend throttles for Cameras & Africa corridors with weekly review.',
      'Risk Mitigation & Governance: Maintain zero PII in middleware logs, enforce 4-hour SLA on TRANSFER manual review escalation, and provide Ops managers a one-click override during peak promos.',
    ],
    visualCallouts: [
      { label: 'Weeks 1–2', value: 'Shadow Audit', tone: 'neutral' },
      { label: 'Weeks 3–4', value: '25% Canary A/B', tone: 'amber' },
      { label: 'Weeks 5–6', value: 'Global Rollout', tone: 'emerald' },
      { label: 'Data Governance', value: 'Zero PII Logged', tone: 'emerald' },
    ],
    speakerNotes:
      'Close with execution discipline: a 6-week de-risked rollout starting in Shadow Mode ensures zero disruption to live checkout. Success is tracked via 4 clear pilot KPIs: OTD Rate, Checkout Conversion Delta, Unit Margin Floor Compliance, and TRANSFER Hold Clearance Time.',
    qaPrompt: {
      question: 'What is the single biggest operational risk during Weeks 3–4 and how do you contain it?',
      defense:
        'Checkout cart abandonment if customers react negatively to post-noon Same-Day removal or 2-day First Class labels. Our 25% A/B canary tests conversion elasticity directly before global rollout, and pairs accurate SLA dates with transparent delivery tracking.',
    },
  },
];

interface ExecutiveDeckProps {
  onDownloadPdf?: () => void;
  isExportingPdf?: boolean;
}

export const ExecutiveDeck: React.FC<ExecutiveDeckProps> = ({
  onDownloadPdf,
  isExportingPdf = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedAll, setCopiedAll] = useState(false);

  const slide = SLIDES[currentIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCopyAllSlides = async () => {
    const fullText = SLIDES.map((s) => {
      const bullets = s.bullets.map((b) => `  - ${b}`).join('\n');
      const stats = s.visualCallouts.map((c) => `${c.label}: ${c.value}`).join(' | ');
      return [
        `=== SLIDE ${s.slideNumber}: ${s.title} ===`,
        `Kicker: ${s.kicker}`,
        `Hero Metric: ${s.headlineStat} (${s.headlineLabel})`,
        `Key Points:\n${bullets}`,
        `Callout Metrics: ${stats}`,
        `Speaker Notes: ${s.speakerNotes}`,
        `Q&A Prep — Q: ${s.qaPrompt.question}`,
        `Q&A Prep — A: ${s.qaPrompt.defense}`,
      ].join('\n');
    }).join('\n\n');

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    } catch {
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Presentation className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-100 tracking-tight">
                8-Slide Executive Deck &amp; Round 3 Q&amp;A Presenter
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                MATRIX 6–8 slide deliverable · Use Previous / Next or Arrow keys to navigate slides.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyAllSlides}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied All 8 Slides
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy All Slide Text for PowerPoint
                </>
              )}
            </button>

            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0F172A] border border-emerald-500/60 text-emerald-300 rounded-lg hover:bg-emerald-500/10 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Building .PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    Download .PDF
                  </>
                )}
              </button>
            )}

            <div className="inline-flex items-center gap-1 bg-[#0F172A] border border-[#334155] rounded-lg p-1">
              <button
                type="button"
                onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-200 rounded-md hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <span className="px-2 text-xs font-mono tabular-nums text-slate-300">
                {slide.slideNumber} / {SLIDES.length}
              </span>
              <button
                type="button"
                onClick={() => setCurrentIndex((p) => Math.min(SLIDES.length - 1, p + 1))}
                disabled={currentIndex === SLIDES.length - 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-200 rounded-md hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#334155] flex items-center gap-1.5 overflow-x-auto pb-1">
          {SLIDES.map((s, idx) => (
            <button
              key={s.slideNumber}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                idx === currentIndex
                  ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-300'
                  : 'bg-[#0F172A] border border-[#334155] text-slate-400 hover:text-slate-200'
              }`}
            >
              Slide {s.slideNumber}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <article className="xl:col-span-8 bg-[#1E293B] border border-[#334155] rounded-xl p-6 sm:p-8 flex flex-col justify-between min-h-[480px]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#334155]">
              <span className="text-xs font-medium text-emerald-400">{slide.kicker}</span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Slide 0{slide.slideNumber} of 0{SLIDES.length}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-100 leading-snug text-balance">
                  {slide.title}
                </h2>
              </div>
              <div className="lg:col-span-4 bg-[#0F172A] border border-[#334155] rounded-lg p-4">
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                  {slide.headlineStat}
                </div>
                <div className="text-xs text-slate-400 mt-1 leading-snug">
                  {slide.headlineLabel}
                </div>
              </div>
            </div>

            <ul className="mt-6 space-y-3">
              {slide.bullets.map((bullet, idx) => {
                const colonIdx = bullet.indexOf(':');
                const lead = colonIdx > -1 ? bullet.slice(0, colonIdx + 1) : '';
                const rest = colonIdx > -1 ? bullet.slice(colonIdx + 1) : bullet;
                return (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-emerald-400 mt-1 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>
                      {lead && <strong className="text-slate-100 font-semibold">{lead}</strong>}
                      {rest}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-8 pt-5 border-t border-[#334155] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {slide.visualCallouts.map((c) => {
              const valueTone =
                c.tone === 'emerald'
                  ? 'text-emerald-400'
                  : c.tone === 'amber'
                  ? 'text-amber-400'
                  : c.tone === 'rose'
                  ? 'text-rose-400'
                  : 'text-slate-100';
              return (
                <div
                  key={c.label}
                  className="bg-[#0F172A] border border-[#334155] rounded-lg p-3"
                >
                  <div className="text-[11px] text-slate-400">{c.label}</div>
                  <div className={`text-sm font-bold font-mono tabular-nums mt-1 ${valueTone}`}>
                    {c.value}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <aside className="xl:col-span-4 space-y-5">
          <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#334155]">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-100">
                Executive Speaker Notes
              </h3>
            </div>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              {slide.speakerNotes}
            </p>
          </section>

          <section className="bg-[#1E293B] border border-[#334155] rounded-xl p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#334155]">
              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-100">
                Round 3 Judge Q&amp;A Defense Prompt
              </h3>
            </div>
            <div className="mt-3 space-y-3">
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3.5">
                <div className="text-xs font-medium text-amber-400 mb-1">
                  Anticipated Judge Question
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  &ldquo;{slide.qaPrompt.question}&rdquo;
                </p>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-lg p-3.5">
                <div className="text-xs font-medium text-emerald-400 mb-1">
                  Data-Backed Response
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {slide.qaPrompt.defense}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
