import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PptxGenJS from 'pptxgenjs';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LIVE_URL =
  process.env.PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://playwell-guardrail-engine.vercel.app');

const C = {
  bg: '0F172A',
  card: '1E293B',
  border: '334155',
  text: 'F1F5F9',
  sub: 'CBD5E1',
  muted: '94A3B8',
  emerald: '10B981',
  amber: 'F59E0B',
  rose: 'F43F5E',
  slate: '64748B',
};

const FONT_MAIN = 'Arial';
const FONT_CODE = 'Consolas';

const SPEAKER_NOTES = [
  {
    notes:
      'Open simply and confidently: Before diving into numbers, introduce our project—the Playwell Campaign Guardrail Engine—and show judges they can scan the QR code or click the link to explore the live dashboard and simulator anytime.',
    q: 'Why build a rules-based middleware instead of training a black-box ML delay predictor?',
    a: 'Our correlation audit proved the pre-scored ML decoy columns had |r| <= 0.0052, whereas deterministic rules like the 12:00 PM Same-Day cliff (0% vs 100% late) and First Class 1.0d vs 2.0d gap (100% late) explain over half of all breaches with complete transparency for operations teams.',
  },
  {
    notes:
      'Establish analytical credibility early: Most teams blindly average 180,519 item rows and double-count multi-item orders, or trust synthetic decoy columns. We deduplicated to 65,752 unique orders (62,897 active) and verified every field first.',
    q: 'How did you reconstruct the 128 corrupted "###??@@" scheduled shipping days without guessing?',
    a: 'Scheduled shipping days are a 1-to-1 deterministic lookup of Shipping Mode across all 180,391 clean rows (Same Day = 0d, First Class = 1d, Second Class = 2d, Standard Class = 4d), enabling 100% exact recovery.',
  },
  {
    notes:
      'Key insight: Playwell does not have a holiday capacity crisis—it has a promise calibration issue. First Class and Second Class account for 53.83% of all late orders simply because checkout promises 1 and 2 days on 2-day and 4-day transit lanes.',
    q: 'Why does Standard Class have a 39.85% late rate when its actual mean (3.99d) matches its 4.0d schedule?',
    a: '3.99d is the average of a spread where roughly 40% take 5–6 days and 60% arrive in 2–4 days. That confirms normal carrier variance, whereas First and Second Class have fixed systematic offsets of +1.0d and +2.0d.',
  },
  {
    notes:
      'Three surgical operational leaks: Same-Day orders after noon miss 100% of the time; 100% of all $1.57M canceled and fraud orders happen exclusively on TRANSFER payments; and 13,293 discounted orders leaked -$2.49M in negative margin.',
    q: 'Why not ban TRANSFER payments outright if 100% of fraud and cancellations happen there?',
    a: 'TRANSFER is used by legitimate Corporate and high-ticket buyers. Putting an instant verification hold above $250 before warehouse picking protects ops labor without blocking genuine conversion.',
  },
  {
    notes:
      'Walk through the 5 practical rules in plain business terms: each rule resolves a real handoff failure between Marketing promos, Checkout promises, Warehouse cutoffs, and Finance margin protection.',
    q: 'Could capping discounts at 15% or throttling Africa and Cameras ads hurt top-line GMV targets?',
    a: 'Unprofitable GMV destroys value: 13,293 orders currently lose -$2.49M. Shifting ad spend away from 60%+ late corridors toward reliable lanes maximizes profitable repeat GMV.',
  },
  {
    notes:
      'Address the core case question: how to improve reliability without creating an operational headache. A stateless webhook sits cleanly between Checkout, WMS, and Ad platforms with a 2-week integration timeline and zero ERP rewrites.',
    q: 'What happens if the guardrail webhook goes down during a major campaign?',
    a: 'A 50ms circuit breaker falls back to cached edge defaults (11:30 AM Same-Day cutoff and 15% discount cap), ensuring checkout never stalls.',
  },
  {
    notes:
      'Keep ROI grounded and honest: Conservative modeling shows a -33.5 pp reduction in perceived SLA breaches and +$750K–$1.25M in annualized profit protection—explicitly bounded to historical loss pools in the data.',
    q: 'Isn’t recalibrating First Class from 1 day to 2 days just moving the goalpost rather than speeding up shipping?',
    a: 'Customers judge reliability against the expectation set at checkout. Promising 1 day and delivering in 2 days creates 100% disappointment; promising 2 days and hitting 2.00 days restores trust while Ops negotiates faster lanes.',
  },
  {
    notes:
      'Close with a realistic 6-week pilot: start in read-only Shadow Mode for 2 weeks, run a 25% A/B canary in Weeks 3–4, then scale globally in Weeks 5–6—while staying transparent about the 4 dataset limitations.',
    q: 'What is the biggest operational risk during the Weeks 3–4 pilot and how do you contain it?',
    a: 'Cart abandonment if shoppers react to afternoon Same-Day removal or 2-day labels. Our 25% A/B canary measures conversion elasticity directly with an automatic rollback trigger if conversion dips >1.5%.',
  },
];

function addHeader(slide, kicker, title, slideNum) {
  slide.background = { color: C.bg };

  slide.addText(kicker, {
    x: 0.55,
    y: 0.3,
    w: 9.5,
    h: 0.25,
    fontFace: FONT_MAIN,
    fontSize: 10,
    bold: true,
    color: C.emerald,
  });

  slide.addText(`${slideNum} / 8`, {
    x: 11.8,
    y: 0.3,
    w: 0.98,
    h: 0.25,
    fontFace: FONT_CODE,
    fontSize: 10,
    color: C.muted,
    align: 'right',
  });

  slide.addShape('rect', {
    x: 0.55,
    y: 0.6,
    w: 12.23,
    h: 0.015,
    fill: { color: C.border },
    line: { color: C.border, width: 0 },
  });

  slide.addText(title, {
    x: 0.55,
    y: 0.72,
    w: 12.23,
    h: 0.75,
    fontFace: FONT_MAIN,
    fontSize: 20,
    bold: true,
    color: C.text,
    valign: 'top',
  });
}

function addNotes(slide, idx) {
  const n = SPEAKER_NOTES[idx];
  slide.addNotes(
    `SPEAKER NOTES:\n${n.notes}\n\nROUND 3 Q&A PREP:\nQ: ${n.q}\nA: ${n.a}`
  );
}

function addPointCard(slide, x, y, w, h, heading, body, accentColor = C.emerald) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.06,
    fill: { color: C.card },
    line: { color: C.border, width: 1 },
  });
  slide.addText(heading, {
    x: x + 0.18,
    y: y + 0.12,
    w: w - 0.36,
    h: 0.28,
    fontFace: FONT_MAIN,
    fontSize: 11.5,
    bold: true,
    color: accentColor,
  });
  slide.addText(body, {
    x: x + 0.18,
    y: y + 0.42,
    w: w - 0.36,
    h: h - 0.52,
    fontFace: FONT_MAIN,
    fontSize: 10.5,
    color: C.sub,
    valign: 'top',
  });
}

async function generateDeck() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Team Playwell';
  pptx.company = 'YUKTA 2026 CaseQuest';
  pptx.title = 'Playwell Campaign Guardrail Engine';

  const qrDataUrl = await QRCode.toDataURL(LIVE_URL, {
    width: 360,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });

  {
    const s = pptx.addSlide();
    s.background = { color: C.bg };

    s.addText('YUKTA 2026  |  CASEQUEST ROUND 2 SUBMISSION', {
      x: 0.75,
      y: 0.7,
      w: 7.2,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 11,
      bold: true,
      color: C.emerald,
    });

    s.addText('Playwell Campaign Guardrail Engine', {
      x: 0.75,
      y: 1.2,
      w: 7.2,
      h: 1.35,
      fontFace: FONT_MAIN,
      fontSize: 34,
      bold: true,
      color: C.text,
      valign: 'top',
    });

    s.addText('Turning Fulfilment Reliability into Profitable Campaign Growth', {
      x: 0.75,
      y: 2.65,
      w: 7.0,
      h: 0.65,
      fontFace: FONT_MAIN,
      fontSize: 16,
      color: C.sub,
      valign: 'top',
    });

    s.addShape('rect', {
      x: 0.75,
      y: 3.45,
      w: 2.2,
      h: 0.04,
      fill: { color: C.emerald },
      line: { color: C.emerald, width: 0 },
    });

    s.addText(
      'An executive analytics dashboard and lightweight pre-flight decision engine built to protect delivery promises, order margins, and ad spend before Playwell scales acquisition.',
      {
        x: 0.75,
        y: 3.75,
        w: 6.8,
        h: 1.0,
        fontFace: FONT_MAIN,
        fontSize: 12.5,
        color: C.muted,
        valign: 'top',
      }
    );

    s.addShape('roundRect', {
      x: 0.75,
      y: 5.15,
      w: 6.8,
      h: 1.45,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Submitted For', {
      x: 0.98,
      y: 5.3,
      w: 3.0,
      h: 0.25,
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: C.muted,
    });
    s.addText('TAPMI Analytics Forum (TAF) & MATRIX', {
      x: 0.98,
      y: 5.56,
      w: 6.3,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: C.text,
    });
    s.addText('Prepared by: Team Playwell (MBA / PGDM CaseQuest)', {
      x: 0.98,
      y: 5.95,
      w: 6.3,
      h: 0.28,
      fontFace: FONT_MAIN,
      fontSize: 11,
      color: C.sub,
    });
    s.addText('Scope: 2015–2018 Transactional Audit · Live BI + Simulator', {
      x: 0.98,
      y: 6.24,
      w: 6.3,
      h: 0.24,
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: C.muted,
    });

    s.addShape('roundRect', {
      x: 8.15,
      y: 0.85,
      w: 4.5,
      h: 5.75,
      rectRadius: 0.1,
      fill: { color: C.card },
      line: { color: C.emerald, width: 1.5 },
    });

    s.addText('Live Interactive Dashboard', {
      x: 8.35,
      y: 1.12,
      w: 4.1,
      h: 0.36,
      fontFace: FONT_MAIN,
      fontSize: 14,
      bold: true,
      color: C.text,
      align: 'center',
    });

    s.addText('Scan to explore charts, simulator & audit', {
      x: 8.35,
      y: 1.5,
      w: 4.1,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: C.muted,
      align: 'center',
    });

    s.addShape('roundRect', {
      x: 8.9,
      y: 1.98,
      w: 3.0,
      h: 3.0,
      rectRadius: 0.08,
      fill: { color: 'FFFFFF' },
      line: { color: C.border, width: 1 },
    });

    s.addImage({
      data: qrDataUrl,
      x: 9.02,
      y: 2.1,
      w: 2.76,
      h: 2.76,
    });

    s.addShape('roundRect', {
      x: 8.42,
      y: 5.2,
      w: 3.96,
      h: 0.55,
      rectRadius: 0.06,
      fill: { color: C.emerald },
      line: { color: C.emerald, width: 0 },
    });

    s.addText('Open Live Web Application', {
      x: 8.42,
      y: 5.22,
      w: 3.96,
      h: 0.5,
      fontFace: FONT_MAIN,
      fontSize: 11.5,
      bold: true,
      color: C.bg,
      align: 'center',
      valign: 'middle',
      hyperlink: { url: LIVE_URL, tooltip: 'Launch Playwell Guardrail Engine' },
    });

    s.addText(LIVE_URL, {
      x: 8.35,
      y: 5.9,
      w: 4.1,
      h: 0.45,
      fontFace: FONT_CODE,
      fontSize: 8,
      color: C.sub,
      align: 'center',
      valign: 'top',
      hyperlink: { url: LIVE_URL, tooltip: 'Launch Playwell Guardrail Engine' },
    });

    addNotes(s, 0);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '01 · DATA HYGIENE & GOVERNANCE',
      'Before analyzing performance, we cleaned 180,519 rows and resolved 5 hidden data traps',
      2
    );

    addPointCard(
      s,
      0.55,
      1.65,
      6.1,
      1.0,
      '1. Order-Level Deduplication (Granularity Fix)',
      'Multi-item baskets repeat order IDs up to 5 times. We separated 180,519 item rows into 65,752 unique orders (62,897 active fulfillable; 2,855 canceled/fraud isolated).',
      C.emerald
    );
    addPointCard(
      s,
      0.55,
      2.78,
      6.1,
      1.05,
      '2. Corrupted Strings, Currency & Dates Restored',
      'Normalized 107,752 Standard Class text variants, stripped "$" from 14,442 sales values, mapped 128 "###??@@" rows deterministically, and fixed Jan 2–12 mixed DD/MM/YYYY dates.',
      C.amber
    );
    addPointCard(
      s,
      0.55,
      3.96,
      6.1,
      1.15,
      '3. Zero-Signal Decoys & PII Columns Excluded',
      'Correlation testing proved 4 decoy columns had near-zero relationship with late delivery (|r| <= 0.0052). All masked PII and 100%-null descriptions were pruned.',
      C.rose
    );

    s.addShape('roundRect', {
      x: 0.55,
      y: 5.3,
      w: 6.1,
      h: 1.5,
      rectRadius: 0.06,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });
    s.addText('Clean Analytical Scope Established', {
      x: 0.75,
      y: 5.44,
      w: 5.7,
      h: 0.28,
      fontFace: FONT_MAIN,
      fontSize: 11,
      bold: true,
      color: C.text,
    });
    s.addText(
      '62,897 Active Orders  ·  $35.21M Gross Sales  ·  $3.81M Net Profit (12.00% Margin)  ·  100% Valid Records Retained',
      {
        x: 0.75,
        y: 5.82,
        w: 5.7,
        h: 0.75,
        fontFace: FONT_MAIN,
        fontSize: 11,
        color: C.emerald,
        valign: 'top',
      }
    );

    s.addShape('roundRect', {
      x: 6.95,
      y: 1.65,
      w: 5.83,
      h: 5.15,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Forensic Audit Summary & Decoy Rejection Proof', {
      x: 7.15,
      y: 1.82,
      w: 5.4,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: C.text,
    });

    const auditRows = [
      [
        { text: 'Data Trap / Column', options: { bold: true, color: C.muted, fill: { color: C.bg } } },
        { text: 'Empirical Finding', options: { bold: true, color: C.muted, fill: { color: C.bg } } },
        { text: 'Action', options: { bold: true, color: C.muted, fill: { color: C.bg }, align: 'right' } },
      ],
      [
        { text: 'Repeated Order IDs', options: { color: C.text } },
        { text: '180,519 rows across 65,752 orders', options: { color: C.sub } },
        { text: 'Deduplicated', options: { color: C.emerald, bold: true, align: 'right' } },
      ],
      [
        { text: 'Dirty Text & "###??@@"', options: { color: C.text } },
        { text: '122K+ text, "$" & Dept ID 4 fixes', options: { color: C.sub } },
        { text: 'Normalized', options: { color: C.emerald, bold: true, align: 'right' } },
      ],
      [
        { text: 'Jan 2–12 Mixed Dates', options: { color: C.text } },
        { text: 'DD/MM vs MM/DD inversion trap', options: { color: C.sub } },
        { text: 'Fixed & Anchored', options: { color: C.emerald, bold: true, align: 'right' } },
      ],
      [
        { text: 'Delivery_Risk_Probability', options: { color: C.text } },
        { text: 'Correlation r = -0.0022', options: { color: C.amber } },
        { text: 'Dropped', options: { color: C.rose, bold: true, align: 'right' } },
      ],
      [
        { text: 'Product_Market_Fit_Index', options: { color: C.text } },
        { text: 'Correlation r = -0.0052', options: { color: C.amber } },
        { text: 'Dropped', options: { color: C.rose, bold: true, align: 'right' } },
      ],
      [
        { text: 'CLV_Predicted & Zodiac', options: { color: C.text } },
        { text: 'r = +0.0009 / 54.2–55.3% flat', options: { color: C.amber } },
        { text: 'Dropped', options: { color: C.rose, bold: true, align: 'right' } },
      ],
      [
        { text: 'PII & Null Description', options: { color: C.text } },
        { text: '100% null Desc / masked PII', options: { color: C.sub } },
        { text: 'Pruned', options: { color: C.emerald, bold: true, align: 'right' } },
      ],
    ];

    s.addTable(auditRows, {
      x: 7.15,
      y: 2.25,
      w: 5.43,
      h: 4.3,
      colW: [1.85, 2.43, 1.15],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      fill: { color: C.bg },
      border: { type: 'solid', color: C.border, pt: 0.75 },
      valign: 'middle',
    });

    addNotes(s, 1);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '02 · BOTTLENECK DIAGNOSIS I',
      '57.3% of orders arrive late — driven by broken checkout promises, not seasonal volume',
      3
    );

    addPointCard(
      s,
      0.55,
      1.65,
      5.7,
      1.4,
      'Express Tiers Drive 53.83% of All Late Deliveries',
      '19,405 of Playwell’s 36,048 late orders come solely from First Class and Second Class. Checkout advertises 1-day and 2-day speed on lanes that consistently take 2 and 4 days.',
      C.rose
    );

    addPointCard(
      s,
      0.55,
      3.22,
      5.7,
      1.4,
      'Flat Failure Across All 3 Years (Not a Peak Issue)',
      'Active late rates barely moved across 2015 (57.17%), 2016 (57.61%), and 2017 (57.03%), and stayed between 56.4% and 58.3% every month. Fixing holiday surges alone won’t solve this.',
      C.amber
    );

    addPointCard(
      s,
      0.55,
      4.79,
      5.7,
      1.4,
      'Highest-Risk Category & Corridor Hotspots',
      'While top volume categories (Fishing, Cleats) sit near 57.3% late, Cameras hits 61.21% late ($254K sales) and Central Africa reaches 60.04% late — making them prime ad-spend traps.',
      C.emerald
    );

    s.addShape('roundRect', {
      x: 6.55,
      y: 1.65,
      w: 6.23,
      h: 5.15,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Promised vs. Actual Delivery Time by Shipping Mode', {
      x: 6.8,
      y: 1.82,
      w: 5.7,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 12.5,
      bold: true,
      color: C.text,
    });

    const modes = [
      {
        name: 'First Class (9,602 orders)',
        sched: 1.0,
        actual: 2.0,
        late: '100.00% Late',
        color: C.rose,
      },
      {
        name: 'Second Class (12,256 orders)',
        sched: 2.0,
        actual: 4.0,
        late: '79.99% Late',
        color: C.rose,
      },
      {
        name: 'Standard Class (37,632 orders)',
        sched: 4.0,
        actual: 3.99,
        late: '39.85% Late',
        color: C.emerald,
      },
      {
        name: 'Same Day (3,407 orders)',
        sched: 0.0,
        actual: 0.48,
        late: '48.37% Late',
        color: C.amber,
      },
    ];

    const maxBarW = 3.2;
    modes.forEach((m, idx) => {
      const yTop = 2.35 + idx * 1.05;
      s.addText(m.name, {
        x: 6.8,
        y: yTop,
        w: 3.8,
        h: 0.25,
        fontFace: FONT_MAIN,
        fontSize: 10.5,
        bold: true,
        color: C.text,
      });
      s.addText(m.late, {
        x: 10.7,
        y: yTop,
        w: 1.8,
        h: 0.25,
        fontFace: FONT_CODE,
        fontSize: 10.5,
        bold: true,
        color: m.color,
        align: 'right',
      });

      const schedW = Math.max(0.08, (m.sched / 4.2) * maxBarW);
      s.addShape('rect', {
        x: 6.8,
        y: yTop + 0.3,
        w: schedW,
        h: 0.18,
        fill: { color: C.slate },
        line: { color: C.slate, width: 0 },
      });
      s.addText(`Promised: ${m.sched.toFixed(1)}d`, {
        x: 6.8 + schedW + 0.12,
        y: yTop + 0.26,
        w: 1.8,
        h: 0.24,
        fontFace: FONT_MAIN,
        fontSize: 9,
        color: C.muted,
      });

      const actW = Math.max(0.18, (m.actual / 4.2) * maxBarW);
      s.addShape('rect', {
        x: 6.8,
        y: yTop + 0.54,
        w: actW,
        h: 0.18,
        fill: { color: m.color },
        line: { color: m.color, width: 0 },
      });
      s.addText(`Actual: ${m.actual.toFixed(2)}d`, {
        x: 6.8 + actW + 0.12,
        y: yTop + 0.5,
        w: 1.8,
        h: 0.24,
        fontFace: FONT_MAIN,
        fontSize: 9,
        bold: true,
        color: C.text,
      });
    });

    addNotes(s, 2);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '03 · BOTTLENECK DIAGNOSIS II',
      'Three hidden operational leaks threaten every dollar of new marketing spend',
      4
    );

    const pillars = [
      {
        x: 0.55,
        tag: 'THE 12:00 PM BINARY CLIFF',
        stat: '0% vs 100%',
        statSub: 'Same-Day Late Rate Split',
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
        statSub: '100% of Canceled & Fraud Orders',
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
        statSub: 'Lost on 13,293 Active Orders',
        color: C.rose,
        lines: [
          'Overall active margin looks healthy at 12.00% ($3.81M profit on $33.05M net sales).',
          'However, 21.13% of active orders (13,293) were fulfilled at a net loss totaling -$2.49M.',
          'Scaling promo discounts without a unit margin floor accelerates cash burn.',
        ],
      },
    ];

    pillars.forEach((p) => {
      s.addShape('roundRect', {
        x: p.x,
        y: 1.65,
        w: 3.88,
        h: 5.15,
        rectRadius: 0.08,
        fill: { color: C.card },
        line: { color: C.border, width: 1 },
      });

      s.addText(p.tag, {
        x: p.x + 0.22,
        y: 1.85,
        w: 3.44,
        h: 0.26,
        fontFace: FONT_MAIN,
        fontSize: 9.5,
        bold: true,
        color: p.color,
      });

      s.addText(p.stat, {
        x: p.x + 0.22,
        y: 2.22,
        w: 3.44,
        h: 0.55,
        fontFace: FONT_CODE,
        fontSize: 26,
        bold: true,
        color: p.color,
      });

      s.addText(p.statSub, {
        x: p.x + 0.22,
        y: 2.8,
        w: 3.44,
        h: 0.28,
        fontFace: FONT_MAIN,
        fontSize: 10.5,
        bold: true,
        color: C.text,
      });

      s.addShape('rect', {
        x: p.x + 0.22,
        y: 3.18,
        w: 3.44,
        h: 0.015,
        fill: { color: C.border },
        line: { color: C.border, width: 0 },
      });

      p.lines.forEach((line, lIdx) => {
        s.addText(`• ${line}`, {
          x: p.x + 0.22,
          y: 3.35 + lIdx * 1.1,
          w: 3.44,
          h: 0.98,
          fontFace: FONT_MAIN,
          fontSize: 10,
          color: C.sub,
          valign: 'top',
        });
      });
    });

    addNotes(s, 3);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '04 · PROPOSED SOLUTION (PCGE)',
      'Five simple pre-flight rules align Marketing, Ops, and Finance before orders hit the floor',
      5
    );

    const rules = [
      {
        num: 'Rule 1 · Same-Day Cutoff Gate',
        desc: 'Automatically shift Same-Day requests placed after 11:30 AM to Next-Day / First Class, eliminating afternoon SLA misses.',
        color: C.emerald,
      },
      {
        num: 'Rule 2 · Honest Express Promises',
        desc: 'Set First Class checkout expectations to 2 business days and route Second Class to validated 2-day lanes or 3–4 day Standard.',
        color: C.amber,
      },
      {
        num: 'Rule 3 · Unit Margin Floor Lock',
        desc: 'Cap promotional discounts at 15% whenever discount > 18% or projected order margin falls below 3.0%.',
        color: C.emerald,
      },
      {
        num: 'Rule 4 · Pre-Pick Payment Verification',
        desc: 'Pause TRANSFER orders above $250 for instant bank verification before releasing pick tickets to the warehouse.',
        color: C.rose,
      },
      {
        num: 'Rule 5 · Smart Campaign Ad Pacing',
        desc: 'Automatically throttle paid acquisition on high-latency corridors (Cameras, Africa >60% late) until delivery SLA drops below 45%.',
        color: C.amber,
      },
    ];

    rules.forEach((r, idx) => {
      addPointCard(s, 0.55, 1.6 + idx * 1.06, 6.4, 0.94, r.num, r.desc, r.color);
    });

    s.addShape('roundRect', {
      x: 7.25,
      y: 1.6,
      w: 5.53,
      h: 5.2,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Live Simulator Example: Afternoon Camera Order', {
      x: 7.45,
      y: 1.78,
      w: 5.1,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: C.text,
    });

    s.addText('Cameras · Europe · Same Day · 3:00 PM · 14% Discount · DEBIT · $620', {
      x: 7.45,
      y: 2.1,
      w: 5.1,
      h: 0.25,
      fontFace: FONT_CODE,
      fontSize: 8.5,
      color: C.muted,
    });

    s.addShape('roundRect', {
      x: 7.45,
      y: 2.5,
      w: 5.13,
      h: 1.85,
      rectRadius: 0.06,
      fill: { color: C.bg },
      line: { color: C.rose, width: 1 },
    });
    s.addText('Without Guardrails (Legacy Execution)', {
      x: 7.62,
      y: 2.62,
      w: 3.3,
      h: 0.26,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      bold: true,
      color: C.rose,
    });
    s.addText('100.0% Breach Risk', {
      x: 10.8,
      y: 2.62,
      w: 1.6,
      h: 0.26,
      fontFace: FONT_CODE,
      fontSize: 10.5,
      bold: true,
      color: C.rose,
      align: 'right',
    });
    s.addText(
      'Order is accepted as Same Day at 3:00 PM after warehouse dispatch closed. Customer gets a guaranteed late delivery while paid ads keep bidding on Cameras.',
      {
        x: 7.62,
        y: 3.0,
        w: 4.8,
        h: 1.15,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: C.sub,
        valign: 'top',
      }
    );

    s.addShape('roundRect', {
      x: 7.45,
      y: 4.55,
      w: 5.13,
      h: 2.0,
      rectRadius: 0.06,
      fill: { color: C.bg },
      line: { color: C.emerald, width: 1 },
    });
    s.addText('With PCGE Guardrails', {
      x: 7.62,
      y: 4.67,
      w: 3.2,
      h: 0.26,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      bold: true,
      color: C.emerald,
    });
    s.addText('8.5% Risk (-91.5 pp)', {
      x: 10.6,
      y: 4.67,
      w: 1.8,
      h: 0.26,
      fontFace: FONT_CODE,
      fontSize: 10.5,
      bold: true,
      color: C.emerald,
      align: 'right',
    });
    s.addText(
      'Rule 1 auto-shifts checkout promise to Next Business Day before order confirmation. Rule 5 throttles Camera ad spend until corridor SLA stabilizes. Net margin ($68.08) stays protected.',
      {
        x: 7.62,
        y: 5.05,
        w: 4.8,
        h: 1.3,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: C.sub,
        valign: 'top',
      }
    );

    addNotes(s, 4);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '05 · TECHNICAL ARCHITECTURE',
      'No ERP overhaul: a lightweight webhook layer connects existing systems in 2 weeks',
      6
    );

    addPointCard(
      s,
      0.55,
      1.65,
      5.8,
      1.15,
      '1. Checkout Pre-Flight Check (< 15 ms)',
      'Before order confirmation, Checkout sends cart context (category, market, hour, discount, payment) to the PCGE API and receives an accurate SLA date and approved discount.',
      C.emerald
    );
    addPointCard(
      s,
      0.55,
      2.95,
      5.8,
      1.15,
      '2. Warehouse Release Gate',
      'Clean orders flow straight to existing WMS pick queues. Only high-value TRANSFER orders (> $250) wait in a lightweight verification hold until payment clears.',
      C.amber
    );
    addPointCard(
      s,
      0.55,
      4.25,
      5.8,
      1.15,
      '3. Daily Ad-Spend Feedback Loop',
      'A lightweight daily SLA job compares corridor performance against the 45% threshold and automatically paces marketing bids on underperforming lanes.',
      C.emerald
    );
    addPointCard(
      s,
      0.55,
      5.55,
      5.8,
      1.15,
      '4. Zero Single-Point Failure Risk',
      'A 50 ms circuit breaker falls back safely to cached static cutoff and margin rules at the CDN edge—guaranteeing checkout stays 100% online.',
      C.sub
    );

    s.addShape('roundRect', {
      x: 6.65,
      y: 1.65,
      w: 6.13,
      h: 5.05,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Sample Pre-Flight Webhook Decision Payload', {
      x: 6.85,
      y: 1.82,
      w: 5.7,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: C.emerald,
    });

    s.addShape('roundRect', {
      x: 6.85,
      y: 2.22,
      w: 5.73,
      h: 4.28,
      rectRadius: 0.06,
      fill: { color: C.bg },
      line: { color: C.border, width: 1 },
    });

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

    s.addText(jsonLines.join('  \n'), {
      x: 7.02,
      y: 2.34,
      w: 5.4,
      h: 4.05,
      fontFace: FONT_CODE,
      fontSize: 9.2,
      color: C.sub,
      valign: 'top',
    });

    addNotes(s, 5);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '06 · QUANTIFIED BUSINESS IMPACT',
      'Conservative projections: -33.5 pp fewer late promises and +$750K–$1.25M profit protected',
      7
    );

    addPointCard(
      s,
      0.55,
      1.65,
      5.5,
      1.55,
      'SLA Reliability Gains (-33.5 pp)',
      'Removing afternoon Same-Day misses (1,648 orders) and recalibrating First and Second Class promises (19,405 breaches) conservatively brings perceived late deliveries down from 57.31% to ~23.8%.',
      C.emerald
    );

    addPointCard(
      s,
      0.55,
      3.38,
      5.5,
      1.55,
      'Margin & Fraud Protection (+$750K–$1.25M)',
      'Capping discounts at 15% recovers 18%–30% (+$450K–$750K) of the -$2.49M loss pool. Pre-WMS holds on high-value TRANSFER orders avoid +$300K–$500K in wasted pick/pack and cancel losses.',
      C.amber
    );

    addPointCard(
      s,
      0.55,
      5.11,
      5.5,
      1.55,
      'Strictly Bounded to Observed Data',
      'Because verified carrier freight invoices and live customer NPS scores are outside the competition dataset, these projections represent conservative scenario bounds—not unverified freight savings.',
      C.sub
    );

    s.addShape('roundRect', {
      x: 6.35,
      y: 1.65,
      w: 6.43,
      h: 5.01,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });

    s.addText('Annualized Scenario Comparison', {
      x: 6.55,
      y: 1.85,
      w: 5.9,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 12.5,
      bold: true,
      color: C.text,
    });

    const impactRows = [
      [
        { text: 'Performance Metric', options: { bold: true, color: C.muted, fill: { color: C.bg } } },
        { text: 'Baseline', options: { bold: true, color: C.muted, fill: { color: C.bg }, align: 'right' } },
        { text: 'Conservative', options: { bold: true, color: C.muted, fill: { color: C.bg }, align: 'right' } },
        { text: 'Base Case', options: { bold: true, color: C.emerald, fill: { color: C.bg }, align: 'right' } },
        { text: 'Stretch', options: { bold: true, color: C.muted, fill: { color: C.bg }, align: 'right' } },
      ],
      [
        { text: 'Active Late Delivery Rate', options: { bold: true, color: C.text } },
        { text: '57.31%', options: { color: C.rose, align: 'right' } },
        { text: '28.5%', options: { color: C.amber, align: 'right' } },
        { text: '23.8%', options: { color: C.emerald, bold: true, align: 'right' } },
        { text: '19.5%', options: { color: C.emerald, align: 'right' } },
      ],
      [
        { text: 'Breach Reduction vs. Now', options: { color: C.sub } },
        { text: '—', options: { color: C.muted, align: 'right' } },
        { text: '-28.8 pp', options: { color: C.amber, align: 'right' } },
        { text: '-33.5 pp', options: { color: C.emerald, bold: true, align: 'right' } },
        { text: '-37.8 pp', options: { color: C.emerald, align: 'right' } },
      ],
      [
        { text: 'Post-Noon Same-Day Misses', options: { bold: true, color: C.text } },
        { text: '1,648 (100%)', options: { color: C.rose, align: 'right' } },
        { text: '0 (Gated)', options: { color: C.emerald, align: 'right' } },
        { text: '0 (Gated)', options: { color: C.emerald, bold: true, align: 'right' } },
        { text: '0 (Gated)', options: { color: C.emerald, align: 'right' } },
      ],
      [
        { text: 'TRANSFER Waste Avoided', options: { bold: true, color: C.text } },
        { text: '$1.57M pool', options: { color: C.rose, align: 'right' } },
        { text: '-60% loss', options: { color: C.amber, align: 'right' } },
        { text: '-80% loss', options: { color: C.emerald, bold: true, align: 'right' } },
        { text: '-90% loss', options: { color: C.emerald, align: 'right' } },
      ],
      [
        { text: 'Bounded Profit Recovery', options: { bold: true, color: C.text } },
        { text: '$0', options: { color: C.muted, align: 'right' } },
        { text: '+$750K', options: { color: C.amber, align: 'right' } },
        { text: '+$1.00M', options: { color: C.emerald, bold: true, align: 'right' } },
        { text: '+$1.25M', options: { color: C.emerald, align: 'right' } },
      ],
    ];

    s.addTable(impactRows, {
      x: 6.55,
      y: 2.3,
      w: 6.03,
      h: 4.1,
      colW: [2.03, 1.0, 1.05, 1.0, 0.95],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      fill: { color: C.bg },
      border: { type: 'solid', color: C.border, pt: 0.75 },
      valign: 'middle',
    });

    addNotes(s, 6);
  }

  {
    const s = pptx.addSlide();
    addHeader(
      s,
      '07 · ROLLOUT PLAN & DATA BOUNDARIES',
      'A low-risk 6-week pilot rollout paired with transparent dataset limitations',
      8
    );

    addPointCard(
      s,
      0.55,
      1.65,
      5.85,
      1.45,
      'Weeks 1–2 · Shadow Mode Validation',
      'Run the webhook in read-only logging mode on Europe & USCA traffic. Verify <15 ms response latency and audit rule decisions against live warehouse timestamps.',
      C.sub
    );

    addPointCard(
      s,
      0.55,
      3.25,
      5.85,
      1.45,
      'Weeks 3–4 · 25% Controlled A/B Canary',
      'Activate Rules 1–4 on 25% of orders in Europe & USCA. Monitor conversion elasticity (auto-rollback if >1.5% dip) and maintain a 4-hour SLA on TRANSFER hold clearances.',
      C.amber
    );

    addPointCard(
      s,
      0.55,
      4.85,
      5.85,
      1.45,
      'Weeks 5–6 · Global Rollout & Ad Pacing',
      'Expand to LATAM, Pacific Asia, and Africa with Rule 5 ad throttling enabled for Cameras and Africa. Enforce zero-PII logging and one-click Ops overrides.',
      C.emerald
    );

    s.addShape('roundRect', {
      x: 6.7,
      y: 1.65,
      w: 6.08,
      h: 4.65,
      rectRadius: 0.08,
      fill: { color: C.card },
      line: { color: C.amber, width: 1.2 },
    });

    s.addText('Explicit Analytical Boundaries (Dataset Constraints)', {
      x: 6.9,
      y: 1.82,
      w: 5.65,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: C.amber,
    });

    const boundaries = [
      {
        t: 'No Live Warehouse Inventory Feeds',
        d: 'Dataset provides historical stock flags (0/1) only—real-time warehouse bin depth requires WMS integration during Weeks 1–2.',
      },
      {
        t: 'No Verified Carrier Rate Cards',
        d: '3PL freight invoices are absent; mode-recalibration assumes neutral carrier cost rather than claiming unverified freight discounts.',
      },
      {
        t: 'No Direct NPS or CSAT Survey Scores',
        d: 'Customer satisfaction impact is inferred from SLA reliability rather than linked survey timestamps.',
      },
      {
        t: 'No Visitor-to-Order Clickstream Link',
        d: 'Product Image URLs cannot substantiate web funnel conversion claims; ROI figures remain strictly bounded scenario models.',
      },
    ];

    boundaries.forEach((b, idx) => {
      const yPos = 2.25 + idx * 0.98;
      s.addShape('roundRect', {
        x: 6.9,
        y: yPos,
        w: 5.68,
        h: 0.88,
        rectRadius: 0.05,
        fill: { color: C.bg },
        line: { color: C.border, width: 1 },
      });
      s.addText(b.t, {
        x: 7.05,
        y: yPos + 0.06,
        w: 5.38,
        h: 0.24,
        fontFace: FONT_MAIN,
        fontSize: 10,
        bold: true,
        color: C.text,
      });
      s.addText(b.d, {
        x: 7.05,
        y: yPos + 0.32,
        w: 5.38,
        h: 0.5,
        fontFace: FONT_MAIN,
        fontSize: 8.8,
        color: C.sub,
        valign: 'top',
      });
    });

    s.addText('Thank you · Scan Slide 1 QR code or open the live dashboard for interactive Q&A exploration.', {
      x: 0.55,
      y: 6.55,
      w: 12.23,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 10,
      color: C.muted,
      align: 'center',
    });

    addNotes(s, 7);
  }

  const outPath = path.join(__dirname, 'Playwell_CaseQuest_Round2_Submission.pptx');
  await pptx.writeFile({ fileName: outPath });
  const stat = fs.statSync(outPath);
  console.log(`Generated ${outPath} (${(stat.size / 1024).toFixed(1)} KB)`);
}

generateDeck().catch((err) => {
  console.error(err);
  process.exit(1);
});
