import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LIVE_URL =
  process.env.PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://playwell-guardrail-engine.vercel.app');

const W = 13.333;
const H = 7.5;

const C = {
  bg: [15, 23, 42],
  card: [30, 41, 59],
  border: [51, 65, 85],
  text: [241, 245, 249],
  sub: [203, 213, 225],
  muted: [148, 163, 184],
  emerald: [16, 185, 129],
  amber: [245, 158, 11],
  rose: [244, 63, 94],
  slate: [100, 116, 139],
  white: [255, 255, 255],
};

function paintBackground(doc) {
  doc.setFillColor(...C.bg);
  doc.rect(0, 0, W, H, 'F');
}

function drawCard(doc, x, y, w, h, borderColor = C.border, fillColor = C.card, r = 0.1) {
  doc.setFillColor(...fillColor);
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.014);
  doc.roundedRect(x, y, w, h, r, r, 'FD');
}

function drawHeader(doc, kicker, title, slideNum) {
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

function drawPointCard(doc, x, y, w, h, heading, body, accent = C.emerald) {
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

async function generatePdf() {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'in',
    format: [W, H],
    compress: true,
  });

  const qrDataUrl = await QRCode.toDataURL(LIVE_URL, {
    width: 400,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });

  paintBackground(doc);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.emerald);
  doc.text('YUKTA 2026  |  CASEQUEST ROUND 2 SUBMISSION', 0.75, 0.85);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(...C.text);
  const coverTitle = doc.splitTextToSize('Playwell Campaign Guardrail Engine', 7.0);
  doc.text(coverTitle, 0.75, 1.45, { lineHeightFactor: 1.15 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(15.5);
  doc.setTextColor(...C.sub);
  doc.text('Turning Fulfilment Reliability into Profitable Campaign Growth', 0.75, 2.85);

  doc.setFillColor(...C.emerald);
  doc.rect(0.75, 3.12, 2.2, 0.045, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...C.muted);
  const introText = doc.splitTextToSize(
    "An executive analytics dashboard and lightweight pre-flight decision engine built to protect delivery promises, order margins, and ad spend before Playwell scales customer acquisition.",
    6.8
  );
  doc.text(introText, 0.75, 3.55, { lineHeightFactor: 1.4 });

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
  doc.textWithLink('Open Live Web Application', 9.42, 5.47, { url: LIVE_URL });

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...C.sub);
  const urlLines = doc.splitTextToSize(LIVE_URL, 4.05);
  doc.text(urlLines, 10.4, 5.92, { align: 'center', lineHeightFactor: 1.3 });
  doc.link(8.35, 5.78, 4.1, 0.65, { url: LIVE_URL });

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
    6.05,
    1.1,
    '1. Order-Level Deduplication (Granularity Fix)',
    'Multi-item baskets repeat order IDs up to 5 times. We separated 180,519 item rows into 65,752 unique orders (62,897 active fulfillable; 2,855 canceled/fraud isolated).',
    C.emerald
  );
  drawPointCard(
    doc,
    0.55,
    2.78,
    6.05,
    1.12,
    '2. Corrupted Strings, Currency & Dates Restored',
    'Normalized 107,752 Standard Class text variants, stripped "$" from 14,442 sales values, mapped 128 "###??@@" rows deterministically, and fixed Jan 2-12 mixed DD/MM/YYYY dates.',
    C.amber
  );
  drawPointCard(
    doc,
    0.55,
    4.03,
    6.05,
    1.15,
    '3. Zero-Signal Decoys & PII Columns Excluded',
    'Correlation testing proved 4 decoy columns had near-zero relationship with late delivery (|r| <= 0.0052). All masked PII and 100%-null descriptions were pruned.',
    C.rose
  );

  drawCard(doc, 0.55, 5.32, 6.05, 1.48, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.text);
  doc.text('Clean Analytical Scope Established', 0.75, 5.65);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.emerald);
  const scopeLines = doc.splitTextToSize(
    '62,897 Active Orders  |  $35.21M Gross Sales  |  $3.81M Net Profit (12.00% Margin)  |  100% Valid Records Retained',
    5.65
  );
  doc.text(scopeLines, 0.75, 5.98, { lineHeightFactor: 1.4 });

  drawCard(doc, 6.9, 1.55, 5.88, 5.25, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...C.text);
  doc.text('Forensic Audit Summary & Decoy Rejection Proof', 7.12, 1.88);

  const auditRows = [
    ['Data Trap / Column', 'Empirical Finding', 'Action', C.muted],
    ['Repeated Order IDs', '180,519 rows -> 65,752 orders', 'Deduplicated', C.emerald],
    ['Dirty Text & "###??@@"', '122K+ text, "$" & Dept 4 fixes', 'Normalized', C.emerald],
    ['Jan 2-12 Mixed Dates', 'DD/MM vs MM/DD inversion fixed', 'Anchored', C.emerald],
    ['Delivery_Risk_Probability', 'Correlation r = -0.0022', 'Dropped', C.rose],
    ['Product_Market_Fit_Index', 'Correlation r = -0.0052', 'Dropped', C.rose],
    ['CLV_Predicted & Zodiac', 'r = +0.0009 / 54.2-55.3% flat', 'Dropped', C.rose],
    ['PII & Null Description', '100% null Desc / masked PII', 'Pruned', C.emerald],
  ];

  auditRows.forEach((row, idx) => {
    const ry = 2.15 + idx * 0.56;
    drawCard(
      doc,
      7.1,
      ry,
      5.48,
      0.48,
      C.border,
      idx === 0 ? C.bg : [22, 32, 50],
      0.04
    );
    doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...(idx === 0 ? C.muted : C.text));
    doc.text(row[0], 7.22, ry + 0.29);

    doc.setTextColor(...(idx === 0 ? C.muted : C.sub));
    doc.text(row[1], 9.15, ry + 0.29);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...row[3]);
    doc.text(row[2], 12.45, ry + 0.29, { align: 'right' });
  });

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
    '19,405 of Playwell\'s 36,048 late orders come solely from First Class and Second Class. Checkout advertises 1-day and 2-day speed on lanes that consistently take 2 and 4 days.',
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

  drawCard(doc, 6.55, 1.55, 6.23, 5.01, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.text);
  doc.text('Promised vs. Actual Delivery Time by Shipping Mode', 6.8, 1.9);

  const modes = [
    { name: 'First Class (9,602 orders)', sched: 1.0, actual: 2.0, late: '100.00% Late', color: C.rose },
    { name: 'Second Class (12,256 orders)', sched: 2.0, actual: 4.0, late: '79.99% Late', color: C.rose },
    { name: 'Standard Class (37,632 orders)', sched: 4.0, actual: 3.99, late: '39.85% Late', color: C.emerald },
    { name: 'Same Day (3,407 orders)', sched: 0.0, actual: 0.48, late: '48.37% Late', color: C.amber },
  ];

  modes.forEach((m, idx) => {
    const yTop = 2.32 + idx * 1.04;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...C.text);
    doc.text(m.name, 6.8, yTop);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...m.color);
    doc.text(m.late, 12.5, yTop, { align: 'right' });

    const maxBarW = 3.2;
    const schedW = Math.max(0.08, (m.sched / 4.2) * maxBarW);
    doc.setFillColor(...C.slate);
    doc.rect(6.8, yTop + 0.12, schedW, 0.2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...C.muted);
    doc.text(`Promised: ${m.sched.toFixed(1)}d`, 6.8 + schedW + 0.12, yTop + 0.26);

    const actW = Math.max(0.18, (m.actual / 4.2) * maxBarW);
    doc.setFillColor(...m.color);
    doc.rect(6.8, yTop + 0.38, actW, 0.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.text);
    doc.text(`Actual: ${m.actual.toFixed(2)}d`, 6.8 + actW + 0.12, yTop + 0.52);
  });

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '03 / BOTTLENECK DIAGNOSIS II',
    'Three hidden operational leaks threaten every dollar of new marketing spend',
    4
  );

  const pillars = [
    {
      x: 0.55,
      tag: 'THE 12:00 PM BINARY CLIFF',
      stat: '0% vs 100%',
      sub: 'Same-Day Late Rate Split',
      color: C.amber,
      lines: [
        'All 1,759 Same-Day orders placed between 00:00 and 11:59 arrived on time (0.00% late).',
        'All 1,648 Same-Day orders placed from 12:00 onward arrived late (100.00% late).',
        'Checkout keeps selling Same-Day delivery 12 hours after warehouse dispatch closes.',
      ],
    },
    {
      x: 4.72,
      tag: 'TRANSFER PAYMENT FRAUD',
      stat: '$1.57M',
      sub: '100% of Canceled & Fraud Orders',
      color: C.rose,
      lines: [
        'Every single Canceled (1,367 orders, $744.4K) and Fraud (1,488 orders, $825.9K) order came via TRANSFER.',
        'Debit, Payment, and Cash recorded 0.0% cancellations or suspected fraud.',
        'Without pre-pick verification, the warehouse wastes labor picking orders destined to cancel.',
      ],
    },
    {
      x: 8.89,
      tag: 'UNCHECKED DISCOUNT LEAKAGE',
      stat: '-$2.49M',
      sub: 'Lost on 13,293 Active Orders',
      color: C.rose,
      lines: [
        'Overall active margin looks healthy at 12.00% ($3.81M profit on $33.05M net sales).',
        'However, 21.13% of active orders (13,293) were fulfilled at a net loss totaling -$2.49M.',
        'Scaling promo discounts without a unit margin floor accelerates cash burn.',
      ],
    },
  ];

  pillars.forEach((p) => {
    drawCard(doc, p.x, 1.55, 3.88, 5.2, C.border, C.card, 0.08);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...p.color);
    doc.text(p.tag, p.x + 0.22, 1.9);

    doc.setFont('courier', 'bold');
    doc.setFontSize(25);
    doc.setTextColor(...p.color);
    doc.text(p.stat, p.x + 0.22, 2.45);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...C.text);
    doc.text(p.sub, p.x + 0.22, 2.82);

    doc.setDrawColor(...C.border);
    doc.line(p.x + 0.22, 3.05, p.x + 3.66, 3.05);

    p.lines.forEach((line, lIdx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.8);
      doc.setTextColor(...C.sub);
      const wrapped = doc.splitTextToSize(`- ${line}`, 3.44);
      doc.text(wrapped, p.x + 0.22, 3.4 + lIdx * 1.1, { lineHeightFactor: 1.35 });
    });
  });

  doc.addPage([W, H], 'landscape');
  drawHeader(
    doc,
    '04 / PROPOSED SOLUTION (PCGE)',
    'Five simple pre-flight rules align Marketing, Ops, and Finance before orders hit the floor',
    5
  );

  const rules = [
    ['Rule 1 | Same-Day Cutoff Gate', 'Automatically shift Same-Day requests placed after 11:30 AM to Next-Day / First Class, eliminating afternoon SLA misses.', C.emerald],
    ['Rule 2 | Honest Express Promises', 'Set First Class checkout expectations to 2 business days and route Second Class to validated 2-day lanes or 3-4 day Standard.', C.amber],
    ['Rule 3 | Unit Margin Floor Lock', 'Cap promotional discounts at 15% whenever discount > 18% or projected order margin falls below 3.0%.', C.emerald],
    ['Rule 4 | Pre-Pick Payment Verification', 'Pause TRANSFER orders above $250 for instant bank verification before releasing pick tickets to the warehouse.', C.rose],
    ['Rule 5 | Smart Campaign Ad Pacing', 'Automatically throttle paid acquisition on high-latency corridors (Cameras, Africa >60% late) until delivery SLA drops below 45%.', C.amber],
  ];

  rules.forEach((r, idx) => {
    drawPointCard(doc, 0.55, 1.52 + idx * 1.07, 6.4, 0.96, r[0], r[1], r[2]);
  });

  drawCard(doc, 7.25, 1.52, 5.53, 5.25, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.text);
  doc.text('Live Simulator Example: Afternoon Camera Order', 7.45, 1.86);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...C.muted);
  doc.text('Cameras | Europe | Same Day | 3:00 PM | 14% Disc | DEBIT | $620', 7.45, 2.15);

  drawCard(doc, 7.45, 2.4, 5.13, 1.92, C.rose, C.bg, 0.06);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.rose);
  doc.text('Without Guardrails (Legacy Execution)', 7.62, 2.7);
  doc.setFont('courier', 'bold');
  doc.text('100.0% Breach Risk', 12.4, 2.7, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...C.sub);
  doc.text(
    doc.splitTextToSize(
      'Order is accepted as Same Day at 3:00 PM after warehouse dispatch closed. Customer gets a guaranteed late delivery while paid ads keep bidding on Cameras.',
      4.75
    ),
    7.62,
    3.08,
    { lineHeightFactor: 1.35 }
  );

  drawCard(doc, 7.45, 4.52, 5.13, 2.05, C.emerald, C.bg, 0.06);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...C.emerald);
  doc.text('With PCGE Guardrails', 7.62, 4.82);
  doc.setFont('courier', 'bold');
  doc.text('8.5% Risk (-91.5 pp)', 12.4, 4.82, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...C.sub);
  doc.text(
    doc.splitTextToSize(
      'Rule 1 auto-shifts checkout promise to Next Business Day before order confirmation. Rule 5 throttles Camera ad spend until corridor SLA stabilizes. Net margin ($68.08) stays protected.',
      4.75
    ),
    7.62,
    5.2,
    { lineHeightFactor: 1.35 }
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

  drawCard(doc, 6.65, 1.55, 6.13, 5.11, C.border, C.card, 0.08);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.emerald);
  doc.text('Sample Pre-Flight Webhook Decision Payload', 6.85, 1.88);

  drawCard(doc, 6.85, 2.1, 5.73, 4.35, C.border, C.bg, 0.06);
  const jsonLines = [
    '{',
    '  "engine": "PCGE-Middleware-Rules-v1",',
    '  "decision": "GUARDRAIL ADJUSTED",',
    '  "input_context": {',
    '    "category": "Cameras", "market": "Europe",',
    '    "requested_mode": "Same Day", "hour_utc": 15,',
    '    "payment": "DEBIT", "order_value_usd": 620',
    '  },',
    '  "enforced_parameters": {',
    '    "checkout_mode": "Next-Day / First Class",',
    '    "wms_pick_release": true,',
    '    "approved_discount_pct": 14,',
    '    "paid_ad_throttle_active": true',
    '  },',
    '  "outcomes": {',
    '    "legacy_breach_risk_pct": 100.0,',
    '    "guarded_breach_risk_pct": 8.5,',
    '    "net_margin_usd": 68.08',
    '  }',
    '}',
  ];
  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.sub);
  doc.text(jsonLines, 7.02, 2.38, { lineHeightFactor: 1.32 });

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

  const outPath = path.join(__dirname, 'Playwell_CaseQuest_Round2_Submission.pdf');
  const arrayBuffer = doc.output('arraybuffer');
  fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
  const stat = fs.statSync(outPath);
  console.log(`Generated ${outPath} (${(stat.size / 1024).toFixed(1)} KB)`);
}

generatePdf().catch((err) => {
  console.error(err);
  process.exit(1);
});
