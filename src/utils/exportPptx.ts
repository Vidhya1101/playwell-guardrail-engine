import PptxGenJS from 'pptxgenjs';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import { SLIDES } from '../components/ExecutiveDeck';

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
};

const FONT_MAIN = 'Arial';
const FONT_CODE = 'Consolas';

interface CapturedVisuals {
  hygieneAuditImg?: string;
  chart1Img?: string;
  chart2Img?: string;
  chart4Img?: string;
  simComparisonImg?: string;
  simWebhookImg?: string;
}

async function captureElementPng(el: Element | null): Promise<string | undefined> {
  if (!el || !(el instanceof HTMLElement)) return undefined;
  try {
    return await toPng(el, {
      pixelRatio: 2,
      backgroundColor: '#0F172A',
      cacheBust: true,
      skipFonts: true,
      fontEmbedCSS: '',
    });
  } catch {
    return undefined;
  }
}

export async function captureLiveScreenshots(
  captureRoot: HTMLElement | null
): Promise<CapturedVisuals> {
  if (!captureRoot) return {};
  const [
    hygieneAuditImg,
    chart1Img,
    chart2Img,
    chart4Img,
    simComparisonImg,
    simWebhookImg,
  ] = await Promise.all([
    captureElementPng(captureRoot.querySelector('[data-capture="hygiene-traps"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-1"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-2"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="chart-4"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="sim-comparison"]')),
    captureElementPng(captureRoot.querySelector('[data-capture="sim-webhook"]')),
  ]);

  return {
    hygieneAuditImg,
    chart1Img,
    chart2Img,
    chart4Img,
    simComparisonImg,
    simWebhookImg,
  };
}

function addHeader(
  slide: PptxGenJS.Slide,
  kicker: string,
  title: string,
  slideNum: number
) {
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

function addNotes(slide: PptxGenJS.Slide, idx: number) {
  const s = SLIDES[idx];
  slide.addNotes(
    `SPEAKER NOTES:\n${s.speakerNotes}\n\nROUND 3 Q&A PREP:\nQ: ${s.qaPrompt.question}\nA: ${s.qaPrompt.defense}`
  );
}

function addPointCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  heading: string,
  body: string,
  accentColor: string = C.emerald
) {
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
    fontSize: 10.2,
    color: C.sub,
    valign: 'top',
  });
}

function addScreenshotCard(
  slide: PptxGenJS.Slide,
  caption: string,
  imgData: string | undefined,
  box: { x: number; y: number; w: number; h: number }
) {
  slide.addShape('roundRect', {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    rectRadius: 0.08,
    fill: { color: C.card },
    line: { color: C.border, width: 1 },
  });

  slide.addText(caption, {
    x: box.x + 0.18,
    y: box.y + 0.12,
    w: box.w - 0.36,
    h: 0.26,
    fontFace: FONT_MAIN,
    fontSize: 10,
    bold: true,
    color: C.emerald,
  });

  if (imgData) {
    slide.addImage({
      data: imgData,
      x: box.x + 0.14,
      y: box.y + 0.42,
      w: box.w - 0.28,
      h: box.h - 0.54,
      sizing: {
        type: 'contain',
        w: box.w - 0.28,
        h: box.h - 0.54,
      },
    });
  } else {
    slide.addText('Live Application Visual Snapshot', {
      x: box.x + 0.2,
      y: box.y + 0.5,
      w: box.w - 0.4,
      h: box.h - 0.7,
      fontFace: FONT_MAIN,
      fontSize: 11,
      color: C.muted,
      align: 'center',
      valign: 'middle',
    });
  }
}

export async function exportSubmissionPptx(captureRoot: HTMLElement | null): Promise<void> {
  const visuals = await captureLiveScreenshots(captureRoot);
  const liveUrl = typeof window !== 'undefined' ? window.location.origin : 'https://playwell-guardrail-engine.vercel.app';

  const qrDataUrl = await QRCode.toDataURL(liveUrl, {
    width: 360,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Team Playwell';
  pptx.company = 'YUKTA 2026 CaseQuest';
  pptx.title = 'Playwell Campaign Guardrail Engine';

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
      hyperlink: { url: liveUrl, tooltip: 'Launch Playwell Guardrail Engine' },
    });

    s.addText(liveUrl, {
      x: 8.35,
      y: 5.9,
      w: 4.1,
      h: 0.45,
      fontFace: FONT_CODE,
      fontSize: 8,
      color: C.sub,
      align: 'center',
      valign: 'top',
      hyperlink: { url: liveUrl, tooltip: 'Launch Playwell Guardrail Engine' },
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
      5.85,
      1.05,
      '1. Order-Level Deduplication (Granularity Fix)',
      'Multi-item baskets repeat order IDs up to 5 times. We separated 180,519 item rows into 65,752 unique orders (62,897 active fulfillable; 2,855 canceled/fraud isolated).',
      C.emerald
    );
    addPointCard(
      s,
      0.55,
      2.83,
      5.85,
      1.1,
      '2. Corrupted Strings, Currency & Dates Restored',
      'Normalized 107,752 Standard Class text variants, stripped "$" from 14,442 sales values, mapped 128 "###??@@" rows deterministically, and fixed Jan 2–12 mixed DD/MM/YYYY dates.',
      C.amber
    );
    addPointCard(
      s,
      0.55,
      4.06,
      5.85,
      1.15,
      '3. Zero-Signal Decoys & PII Columns Excluded',
      'Correlation testing proved Delivery_Risk_Probability (r=-0.0022), PMF Index (r=-0.0052), CLV (r=+0.0009), and Zodiac Sign (54.2%–55.3%) have zero signal. All PII & null descriptions were pruned.',
      C.rose
    );

    s.addShape('roundRect', {
      x: 0.55,
      y: 5.36,
      w: 5.85,
      h: 1.44,
      rectRadius: 0.06,
      fill: { color: C.card },
      line: { color: C.border, width: 1 },
    });
    s.addText('Clean Analytical Scope Established', {
      x: 0.75,
      y: 5.5,
      w: 5.45,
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
        y: 5.88,
        w: 5.45,
        h: 0.75,
        fontFace: FONT_MAIN,
        fontSize: 10.8,
        color: C.emerald,
        valign: 'top',
      }
    );

    addScreenshotCard(
      s,
      'Live Hygiene Audit View (5 Data Traps & Decoy Correlation Proof)',
      visuals.hygieneAuditImg,
      { x: 6.65, y: 1.65, w: 6.13, h: 5.15 }
    );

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
      1.55,
      'Express Tiers Drive 53.83% of All Late Deliveries',
      '19,405 of Playwell’s 36,048 late orders come solely from First Class (1.0d promised vs 2.00d actual = 100% late) and Second Class (2.0d promised vs 4.00d actual = 79.99% late, matching Standard Class at 3.99d).',
      C.rose
    );

    addPointCard(
      s,
      0.55,
      3.38,
      5.7,
      1.55,
      'Flat Failure Across All 3 Years (Not a Peak Issue)',
      'Active late rates barely moved across 2015 (57.17%), 2016 (57.61%), and 2017 (57.03%), and stayed between 56.4% and 58.3% every month. Fixing holiday surges alone won’t solve this.',
      C.amber
    );

    addPointCard(
      s,
      0.55,
      5.11,
      5.7,
      1.55,
      'Highest-Risk Category & Corridor Hotspots',
      'While top volume categories (Fishing, Cleats) sit near 57.3% late, Cameras hits 61.21% late ($254K sales) and Central Africa reaches 60.04% late — making them prime ad-spend traps.',
      C.emerald
    );

    addScreenshotCard(
      s,
      'Live Dashboard: Promised vs. Actual Delivery Time (Chart 1)',
      visuals.chart1Img,
      { x: 6.55, y: 1.65, w: 6.23, h: 5.01 }
    );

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

    addPointCard(
      s,
      0.55,
      1.65,
      5.7,
      1.55,
      'The 12:00 PM Same-Day Cutoff Cliff (0% vs 100% Late)',
      'All 1,759 Same-Day orders placed between 00:00 and 11:59 arrived on time (0.00% late), while all 1,648 orders placed from 12:00 onward arrived late (100.00% late).',
      C.amber
    );

    addPointCard(
      s,
      0.55,
      3.38,
      5.7,
      1.55,
      '100% of Fraud & Cancellations Hit TRANSFER ($1.57M)',
      'Every single Canceled (1,367 orders, $744.4K) and Suspected Fraud (1,488 orders, $825.9K) order came via TRANSFER payments — 0.0% on Debit, Payment, or Cash.',
      C.rose
    );

    addPointCard(
      s,
      0.55,
      5.11,
      5.7,
      1.55,
      'Deep Discounting Leaks -$2.49M in Margin',
      'Overall active margin averages 12.00% ($3.81M net profit on $33.05M net sales), yet 13,293 discounted active orders (21.13%) were fulfilled at a net loss totaling -$2.49M.',
      C.rose
    );

    addScreenshotCard(
      s,
      'Live Dashboard: Same-Day Noon Cutoff Cliff (Chart 2)',
      visuals.chart2Img,
      { x: 6.55, y: 1.65, w: 6.23, h: 2.43 }
    );

    addScreenshotCard(
      s,
      'Live Dashboard: Multi-Year Stability & TRANSFER Concentration (Chart 4)',
      visuals.chart4Img,
      { x: 6.55, y: 4.23, w: 6.23, h: 2.43 }
    );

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
      addPointCard(s, 0.55, 1.6 + idx * 1.06, 5.95, 0.94, r.num, r.desc, r.color);
    });

    addScreenshotCard(
      s,
      'Live Guardrail Simulator: Legacy (100% Breach) vs. PCGE Guarded (8.5% Risk)',
      visuals.simComparisonImg,
      { x: 6.75, y: 1.6, w: 6.03, h: 5.2 }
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

    addScreenshotCard(
      s,
      'Live Simulator Output: Pre-Flight Middleware Webhook Payload (JSON)',
      visuals.simWebhookImg,
      { x: 6.65, y: 1.65, w: 6.13, h: 5.05 }
    );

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

    const impactRows: PptxGenJS.TableRow[] = [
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

    s.addText(
      'Thank you · Scan Slide 1 QR code or open the live dashboard for interactive Q&A exploration.',
      {
        x: 0.55,
        y: 6.55,
        w: 12.23,
        h: 0.3,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: C.muted,
        align: 'center',
      }
    );

    addNotes(s, 7);
  }

  await pptx.writeFile({ fileName: 'Playwell_CaseQuest_Round2_Submission.pptx' });
}
