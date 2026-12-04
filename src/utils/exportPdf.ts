import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';

const W = 13.333;
const H = 7.5;

const C = {
  bg: [15, 23, 42] as [number, number, number],
  card: [30, 41, 59] as [number, number, number],
  border: [51, 65, 85] as [number, number, number],
  text: [241, 245, 249] as [number, number, number],
  sub: [203, 213, 225] as [number, number, number],
  muted: [148, 163, 184] as [number, number, number],
  emerald: [16, 185, 129] as [number, number, number],
  amber: [245, 158, 11] as [number, number, number],
  rose: [244, 63, 94] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

interface CapturedVisual {
  dataUrl: string;
  aspectRatio: number;
}

interface CapturedVisuals {
  hygieneAudit?: CapturedVisual;
  chart1?: CapturedVisual;
  chart2?: CapturedVisual;
  chart4?: CapturedVisual;
  simComparison?: CapturedVisual;
  simWebhook?: CapturedVisual;
}

async function captureElementPng(el: Element | null): Promise<CapturedVisual | undefined> {
  if (!el || !(el instanceof HTMLElement)) return undefined;
  try {
    const rect = el.getBoundingClientRect();
    const aspectRatio = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 9;
    const dataUrl = await toPng(el, {
      pixelRatio: 2,
      backgroundColor: '#0F172A',
      cacheBust: true,
      skipFonts: true,
      fontEmbedCSS: '',
    });
    return { dataUrl, aspectRatio };
  } catch {
    return undefined;
  }
}

async function captureLiveScreenshots(
  captureRoot: HTMLElement | null
): Promise<CapturedVisuals> {
  if (!captureRoot) return {};
  const [hygieneAudit, chart1, chart2, chart4, simComparison, simWebhook] = await Promise.all([
    captureElementPng(captureRoot.querySelector('[data-capture="hygiene-traps"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-1"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-2"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-4"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="sim-comparison"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="sim-webhook"]')),
  ]);

  return { hygieneAudit, chart1, chart2, chart4, simComparison, simWebhook };
}

function paintBackground(doc: jsPDF) {
  doc.setFillColor(...C.bg);
  doc.rect(0, 0, W, H, 'F');
}

function drawCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: [number, number, number] = C.border,
  fillColor: [number, number, number] = C.card,
  r = 0.08
) {
  doc.setFillColor(...fillColor);
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.014);
  doc.roundedRect(x, y, w, h, r, r, 'FD');
}

function drawHeader(doc: jsPDF, kicker: string, title: string, slideNum: number) {
  paintBackground(doc);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.emerald);
  doc.text(kicker, 0.55, 0.42);

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.muted);
  doc.text(`${slideNum} / 8`, W - 0.55, 0.42, { align: 'right' });

  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.015);
  doc.line(0.55, 0.55, W - 0.55, 0.55);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18.5);
  doc.setTextColor(...C.text);
  const titleLines = doc.splitTextToSize(title, W - 1.1);
  doc.text(titleLines, 0.55, 0.92);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  doc.text(
    'Playwell Campaign Guardrail Engine (PCGE)  |  YUKTA 2026 CaseQuest Round 2  |  Audited Dataset (65,752 Unique Orders)',
    0.55,
    H - 0.25
  );
}

function drawPointCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  heading: string,
  body: string,
  accent: [number, number, number] = C.emerald
) {
  drawCard(doc, x, y, w, h, C.border, C.card, 0.08);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...accent);
  doc.text(heading, x + 0.18, y + 0.28);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...C.sub);
  const lines = doc.splitTextToSize(body, w - 0.36);
  doc.text(lines, x + 0.18, y + 0.54, { lineHeightFactor: 1.32 });
}

function drawScreenshotCard(
  doc: jsPDF,
  caption: string,
  visual: CapturedVisual | undefined,
  box: { x: number; y: number; w: number; h: number }
) {
  drawCard(doc, box.x, box.y, box.w, box.h, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.emerald);
  doc.text(caption, box.x + 0.18, box.y + 0.28);

  if (visual) {
    const availW = box.w - 0.28;
    const availH = box.h - 0.5;
    let imgW = availW;
    let imgH = imgW / visual.aspectRatio;
    if (imgH > availH) {
      imgH = availH;
      imgW = imgH * visual.aspectRatio;
    }
    const imgX = box.x + (box.w - imgW) / 2;
    const imgY = box.y + 0.38 + (availH - imgH) / 2;
    doc.addImage(visual.dataUrl, 'PNG', imgX, imgY, imgW, imgH);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...C.muted);
    doc.text('Live Application Visual Snapshot', box.x + box.w / 2, box.y + box.h / 2, {
      align: 'center',
    });
  }
}

export async function exportSubmissionPdf(captureRoot: HTMLElement | null): Promise<void> {
  const visuals = await captureLiveScreenshots(captureRoot);
  const liveUrl = typeof window !== 'undefined' ? window.location.origin : 'https://playwell-guardrail-engine.vercel.app';

  const qrDataUrl = await QRCode.toDataURL(liveUrl, {
    width: 400,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'in',
    format: [W, H],
    compress: true,
  });

  paintBackground(doc);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.emerald);
  doc.text('YUKTA 2026  |  CASEQUEST ROUND 2 SUBMISSION', 0.75, 0.85);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(...C.text);
  doc.text(doc.splitTextToSize('Playwell Campaign Guardrail Engine', 7.0), 0.75, 1.45, {
    lineHeightFactor: 1.15,
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(15.5);
  doc.setTextColor(...C.sub);
  doc.text('Turning Fulfilment Reliability into Profitable Campaign Growth', 0.75, 2.85);

  doc.setFillColor(...C.emerald);
  doc.rect(0.75, 3.12, 2.2, 0.045, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...C.muted);
  doc.text(
    doc.splitTextToSize(
      'An executive analytics dashboard and lightweight pre-flight decision engine built to protect delivery promises, order margins, and ad spend before Playwell scales customer acquisition.',
      6.8
    ),
    0.75,
    3.55,
    { lineHeightFactor: 1.4 }
  );

  drawCard(doc, 0.75, 4.95, 6.8, 1.65, C.border, C.card, 0.1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.muted);
  doc.text('SUBMITTED FOR', 0.98, 5.25);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.text);
  doc.text('TAPMI Analytics Forum (TAF) & MATRIX', 0.98, 5.52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...C.sub);
  doc.text('Prepared by: Team Playwell (MBA / PGDM CaseQuest)', 0.98, 5.88);

  doc.setFontSize(9.5);
  doc.setTextColor(...C.muted);
  doc.text('Scope: 2015-2018 Transactional Audit  |  Interactive BI + Simulator', 0.98, 6.22);

  drawCard(doc, 8.15, 0.85, 4.5, 5.75, C.emerald, C.card, 0.12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(...C.text);
  doc.text('Live Interactive Dashboard', 10.4, 1.28, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...C.muted);
  doc.text('Scan QR or click link to explore charts & simulator', 10.4, 1.6, { align: 'center' });

  drawCard(doc, 8.9, 1.92, 3.0, 3.0, C.border, C.white, 0.08);
  doc.addImage(qrDataUrl, 'PNG', 9.02, 2.04, 2.76, 2.76);

  drawCard(doc, 8.42, 5.15, 3.96, 0.52, C.emerald, C.emerald, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.bg);
  doc.textWithLink('Open Live Web Application', 9.42, 5.47, { url: liveUrl });

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...C.sub);
  doc.text(doc.splitTextToSize(liveUrl, 4.05), 10.4, 5.92, {
    align: 'center',
    lineHeightFactor: 1.3,
  });
  doc.link(8.35, 5.78, 4.1, 0.65, { url: liveUrl });

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '01 / DATA HYGIENE & GOVERNANCE',
    'Before analyzing performance, we cleaned 180,519 rows and resolved 5 hidden data traps',
    2
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.85,
    1.1,
    '1. Order-Level Deduplication (Granularity Fix)',
    'Multi-item baskets repeat order IDs up to 5 times. We separated 180,519 item rows into 65,752 unique orders (62,897 active fulfillable; 2,855 canceled/fraud isolated).',
    C.emerald
  );
  drawPointCard(
    doc,
    0.55,
    2.78,
    5.85,
    1.12,
    '2. Corrupted Strings, Currency & Dates Restored',
    'Normalized 107,752 Standard Class text variants, stripped "$" from 14,442 sales values, mapped 128 "###??@@" rows deterministically, and fixed Jan 2-12 mixed DD/MM/YYYY dates.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    4.03,
    5.85,
    1.15,
    '3. Zero-Signal Decoys & PII Columns Excluded',
    'Correlation testing proved Delivery_Risk_Probability (r=-0.0022), PMF Index (r=-0.0052), CLV (r=+0.0009), and Zodiac Sign (54.2%-55.3%) have zero signal. All PII & null descriptions were pruned.',
    C.rose
  );

  drawCard(doc, 0.55, 5.32, 5.85, 1.48, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.text);
  doc.text('Clean Analytical Scope Established', 0.75, 5.65);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.emerald);
  doc.text(
    doc.splitTextToSize(
      '62,897 Active Orders  |  $35.21M Gross Sales  |  $3.81M Net Profit (12.00% Margin)  |  100% Valid Records Retained',
      5.45
    ),
    0.75,
    5.98,
    { lineHeightFactor: 1.4 }
  );

  drawScreenshotCard(
    doc,
    'Live Hygiene Audit View (5 Data Traps & Decoy Correlation Proof)',
    visuals.hygieneAudit,
    { x: 6.65, y: 1.55, w: 6.13, h: 5.25 }
  );

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '02 / BOTTLENECK DIAGNOSIS I',
    '57.3% of orders arrive late - driven by broken checkout promises, not seasonal volume',
    3
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.7,
    1.55,
    'Express Tiers Drive 53.83% of All Late Deliveries',
    "19,405 of Playwell's 36,048 late orders come solely from First Class (1.0d promised vs 2.00d actual = 100% late) and Second Class (2.0d promised vs 4.00d actual = 79.99% late, matching Standard Class at 3.99d).",
    C.rose
  );
  drawPointCard(
    doc,
    0.55,
    3.28,
    5.7,
    1.55,
    'Flat Failure Across All 3 Years (Not a Peak Issue)',
    'Active late rates barely moved across 2015 (57.17%), 2016 (57.61%), and 2017 (57.03%), and stayed between 56.4% and 58.3% every month. Fixing holiday surges alone will not solve this.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    5.01,
    5.7,
    1.55,
    'Highest-Risk Category & Corridor Hotspots',
    'While top volume categories (Fishing, Cleats) sit near 57.3% late, Cameras hits 61.21% late ($254K sales) and Central Africa reaches 60.04% late - making them prime ad-spend traps.',
    C.emerald
  );

  drawScreenshotCard(
    doc,
    'Live Dashboard: Promised vs. Actual Delivery Time (Chart 1)',
    visuals.chart1,
    { x: 6.55, y: 1.55, w: 6.23, h: 5.01 }
  );

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '03 / BOTTLENECK DIAGNOSIS II',
    'Three hidden operational leaks threaten every dollar of new marketing spend',
    4
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.7,
    1.55,
    'The 12:00 PM Same-Day Cutoff Cliff (0% vs 100% Late)',
    'All 1,759 Same-Day orders placed between 00:00 and 11:59 arrived on time (0.00% late), while all 1,648 orders placed from 12:00 onward arrived late (100.00% late).',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    3.28,
    5.7,
    1.55,
    '100% of Fraud & Cancellations Hit TRANSFER ($1.57M)',
    'Every single Canceled (1,367 orders, $744.4K) and Suspected Fraud (1,488 orders, $825.9K) order came via TRANSFER payments - 0.0% on Debit, Payment, or Cash.',
    C.rose
  );
  drawPointCard(
    doc,
    0.55,
    5.01,
    5.7,
    1.55,
    'Deep Discounting Leaks -$2.49M in Margin',
    'Overall active margin averages 12.00% ($3.81M net profit on $33.05M net sales), yet 13,293 discounted active orders (21.13%) were fulfilled at a net loss totaling -$2.49M.',
    C.rose
  );

  drawScreenshotCard(
    doc,
    'Live Dashboard: Same-Day Noon Cutoff Cliff (Chart 2)',
    visuals.chart2,
    { x: 6.55, y: 1.55, w: 6.23, h: 2.43 }
  );
  drawScreenshotCard(
    doc,
    'Live Dashboard: Multi-Year Stability & TRANSFER Concentration (Chart 4)',
    visuals.chart4,
    { x: 6.55, y: 4.13, w: 6.23, h: 2.43 }
  );

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '04 / PROPOSED SOLUTION (PCGE)',
    'Five simple pre-flight rules align Marketing, Ops, and Finance before orders hit the floor',
    5
  );

  const rules: [string, string, [number, number, number]][] = [
    ['Rule 1 | Same-Day Cutoff Gate', 'Automatically shift Same-Day requests placed after 11:30 AM to Next-Day / First Class, eliminating afternoon SLA misses.', C.emerald],
    ['Rule 2 | Honest Express Promises', 'Set First Class checkout expectations to 2 business days and route Second Class to validated 2-day lanes or 3-4 day Standard.', C.amber],
    ['Rule 3 | Unit Margin Floor Lock', 'Cap promotional discounts at 15% whenever discount > 18% or projected order margin falls below 3.0%.', C.emerald],
    ['Rule 4 | Pre-Pick Payment Verification', 'Pause TRANSFER orders above $250 for instant bank verification before releasing pick tickets to the warehouse.', C.rose],
    ['Rule 5 | Smart Campaign Ad Pacing', 'Automatically throttle paid acquisition on high-latency corridors (Cameras, Africa >60% late) until delivery SLA drops below 45%.', C.amber],
  ];

  rules.forEach((r, idx) => {
    drawPointCard(doc, 0.55, 1.52 + idx * 1.07, 5.95, 0.96, r[0], r[1], r[2]);
  });

  drawScreenshotCard(
    doc,
    'Live Guardrail Simulator: Legacy (100% Breach) vs. PCGE Guarded (8.5% Risk)',
    visuals.simComparison,
    { x: 6.75, y: 1.52, w: 6.03, h: 5.25 }
  );

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '05 / TECHNICAL ARCHITECTURE',
    'No ERP overhaul: a lightweight webhook layer connects existing systems in 2 weeks',
    6
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.8,
    1.18,
    '1. Checkout Pre-Flight Check (< 15 ms)',
    'Before order confirmation, Checkout sends cart context (category, market, hour, discount, payment) to the PCGE API and receives an accurate SLA date and approved discount.',
    C.emerald
  );
  drawPointCard(
    doc,
    0.55,
    2.86,
    5.8,
    1.18,
    '2. Warehouse Release Gate',
    'Clean orders flow straight to existing WMS pick queues. Only high-value TRANSFER orders (> $250) wait in a lightweight verification hold until payment clears.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    4.17,
    5.8,
    1.18,
    '3. Daily Ad-Spend Feedback Loop',
    'A lightweight daily SLA job compares corridor performance against the 45% threshold and automatically paces marketing bids on underperforming lanes.',
    C.emerald
  );
  drawPointCard(
    doc,
    0.55,
    5.48,
    5.8,
    1.18,
    '4. Zero Single-Point Failure Risk',
    'A 50 ms circuit breaker falls back safely to cached static cutoff and margin rules at the CDN edge - guaranteeing checkout stays 100% online.',
    C.sub
  );

  drawScreenshotCard(
    doc,
    'Live Simulator Output: Pre-Flight Middleware Webhook Payload (JSON)',
    visuals.simWebhook,
    { x: 6.65, y: 1.55, w: 6.13, h: 5.11 }
  );

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '06 / QUANTIFIED BUSINESS IMPACT',
    'Conservative projections: -33.5 pp fewer late promises and +$750K-$1.25M profit protected',
    7
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.5,
    1.58,
    'SLA Reliability Gains (-33.5 pp)',
    'Removing afternoon Same-Day misses (1,648 orders) and recalibrating First and Second Class promises (19,405 breaches) conservatively brings perceived late deliveries down from 57.31% to ~23.8%.',
    C.emerald
  );
  drawPointCard(
    doc,
    0.55,
    3.3,
    5.5,
    1.58,
    'Margin & Fraud Protection (+$750K-$1.25M)',
    'Capping discounts at 15% recovers 18%-30% (+$450K-$750K) of the -$2.49M loss pool. Pre-WMS holds on high-value TRANSFER orders avoid +$300K-$500K in wasted pick/pack and cancel losses.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    5.05,
    5.5,
    1.58,
    'Strictly Bounded to Observed Data',
    'Because verified carrier freight invoices and live customer NPS scores are outside the competition dataset, these projections represent conservative scenario bounds - not unverified freight savings.',
    C.sub
  );

  drawCard(doc, 6.35, 1.55, 6.43, 5.08, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.text);
  doc.text('Annualized Scenario Comparison', 6.55, 1.9);

  const impactRows = [
    ['Performance Metric', 'Baseline', 'Conservative', 'Base Case', 'Stretch'],
    ['Active Late Delivery Rate', '57.31%', '28.5%', '23.8%', '19.5%'],
    ['Breach Reduction vs. Now', '-', '-28.8 pp', '-33.5 pp', '-37.8 pp'],
    ['Post-Noon Same-Day Misses', '1,648 (100%)', '0 (Gated)', '0 (Gated)', '0 (Gated)'],
    ['TRANSFER Waste Avoided', '$1.57M pool', '-60% loss', '-80% loss', '-90% loss'],
    ['Bounded Profit Recovery', '$0', '+$750K', '+$1.00M', '+$1.25M'],
  ];

  impactRows.forEach((row, idx) => {
    const ry = 2.2 + idx * 0.72;
    drawCard(
      doc,
      6.55,
      ry,
      6.03,
      0.6,
      C.border,
      idx === 0 ? C.bg : [22, 32, 50],
      0.04
    );
    doc.setFont('helvetica', idx === 0 || idx === 1 || idx === 5 ? 'bold' : 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...(idx === 0 ? C.muted : C.text));
    doc.text(row[0], 6.7, ry + 0.36);

    doc.setFont('courier', idx === 0 ? 'bold' : 'normal');
    doc.setTextColor(...(idx === 0 ? C.muted : C.rose));
    doc.text(row[1], 9.35, ry + 0.36, { align: 'right' });

    doc.setTextColor(...(idx === 0 ? C.muted : C.amber));
    doc.text(row[2], 10.45, ry + 0.36, { align: 'right' });

    doc.setFont('courier', 'bold');
    doc.setTextColor(...C.emerald);
    doc.text(row[3], 11.45, ry + 0.36, { align: 'right' });

    doc.setFont('courier', idx === 0 ? 'bold' : 'normal');
    doc.setTextColor(...(idx === 0 ? C.muted : C.emerald));
    doc.text(row[4], 12.42, ry + 0.36, { align: 'right' });
  });

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '07 / ROLLOUT PLAN & DATA BOUNDARIES',
    'A low-risk 6-week pilot rollout paired with transparent dataset limitations',
    8
  );

  drawPointCard(
    doc,
    0.55,
    1.55,
    5.85,
    1.48,
    'Weeks 1-2  |  Shadow Mode Validation',
    'Run the webhook in read-only logging mode on Europe & USCA traffic. Verify <15 ms response latency and audit rule decisions against live warehouse timestamps.',
    C.sub
  );
  drawPointCard(
    doc,
    0.55,
    3.18,
    5.85,
    1.48,
    'Weeks 3-4  |  25% Controlled A/B Canary',
    'Activate Rules 1-4 on 25% of orders in Europe & USCA. Monitor conversion elasticity (auto-rollback if >1.5% dip) and maintain a 4-hour SLA on TRANSFER hold clearances.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    4.81,
    5.85,
    1.48,
    'Weeks 5-6  |  Global Rollout & Ad Pacing',
    'Expand to LATAM, Pacific Asia, and Africa with Rule 5 ad throttling enabled for Cameras and Africa. Enforce zero-PII logging and one-click Ops overrides.',
    C.emerald
  );

  drawCard(doc, 6.7, 1.55, 6.08, 4.74, C.amber, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.amber);
  doc.text('Explicit Analytical Boundaries (Dataset Constraints)', 6.9, 1.88);

  const boundaries = [
    ['No Live Warehouse Inventory Feeds', 'Dataset provides historical stock flags (0/1) only - real-time bin depth requires WMS integration during Weeks 1-2.'],
    ['No Verified Carrier Rate Cards', '3PL freight invoices are absent; mode-recalibration assumes neutral carrier cost rather than unverified freight discounts.'],
    ['No Direct NPS or CSAT Survey Scores', 'Customer satisfaction impact is inferred from SLA reliability rather than linked survey timestamps.'],
    ['No Visitor-to-Order Clickstream Link', 'Product Image URLs cannot substantiate web funnel conversion claims; ROI figures remain strictly bounded scenario models.'],
  ];

  boundaries.forEach((b, idx) => {
    const by = 2.15 + idx * 1.0;
    drawCard(doc, 6.9, by, 5.68, 0.88, C.border, C.bg, 0.05);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(...C.text);
    doc.text(b[0], 7.05, by + 0.25);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...C.sub);
    doc.text(doc.splitTextToSize(b[1], 5.38), 7.05, by + 0.48, { lineHeightFactor: 1.25 });
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.muted);
  doc.text(
    'Thank you  |  Scan Slide 1 QR code or open the live dashboard for interactive Q&A exploration.',
    W / 2,
    6.72,
    { align: 'center' }
  );

  doc.save('Playwell_CaseQuest_Round2_Submission.pdf');
}
