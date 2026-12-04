import {
  MarketName,
  MARKET_SHIPPING_MATRIX,
  PaymentMethodName,
  ShippingModeName,
  TOP_PRODUCT_CATEGORIES,
} from './groundTruth';

export type SimulatorCategory =
  | 'Fishing'
  | 'Cleats'
  | 'Camping & Hiking'
  | 'Cardio Equipment'
  | "Women's Apparel"
  | 'Cameras';

export interface SimulatorInput {
  category: SimulatorCategory;
  market: MarketName;
  shippingMode: ShippingModeName;
  orderHour: number;
  discountPct: number;
  paymentMethod: PaymentMethodName;
  orderValue: number;
}

export interface TriggeredRule {
  ruleId: string;
  ruleName: string;
  severity: 'adjusted' | 'blocked' | 'throttled';
  badgeText: string;
  actionSummary: string;
  rationale: string;
}

export interface SimulationOutcome {
  legacy: {
    slaBreachRiskPct: number;
    promisedSlaDays: number;
    expectedActualDays: number;
    netMarginPct: number;
    netMarginDollar: number;
    operationalAction: string;
    riskStatus: 'CRITICAL BREACH' | 'ELEVATED RISK' | 'FRAUD EXPOSURE' | 'NOMINAL';
  };
  pcge: {
    slaBreachRiskPct: number;
    effectiveSlaLabel: string;
    effectiveShippingMode: string;
    effectiveDiscountPct: number;
    netMarginPct: number;
    netMarginDollar: number;
    marginProtectedDollar: number;
    operationalAction: string;
    approvalStatus: 'APPROVED' | 'GUARDRAIL ADJUSTED' | 'VERIFICATION HOLD';
    triggeredRules: TriggeredRule[];
    webhookPayload: Record<string, unknown>;
  };
}

export function runPcgeSimulation(input: SimulatorInput): SimulationOutcome {
  const categoryStats =
    TOP_PRODUCT_CATEGORIES.find((c) => c.category === input.category) ??
    TOP_PRODUCT_CATEGORIES[0];

  const matrixCell =
    MARKET_SHIPPING_MATRIX.find(
      (m) => m.market === input.market && m.shippingMode === input.shippingMode
    ) ?? MARKET_SHIPPING_MATRIX[0];

  let legacySlaRiskPct = matrixCell.lateRatePct;
  if (input.shippingMode === 'Same Day') {
    legacySlaRiskPct = input.orderHour >= 12 ? 100.0 : 0.0;
  } else if (input.category === 'Cameras') {
    legacySlaRiskPct = Math.min(100.0, legacySlaRiskPct + 3.9);
  }
  if (input.market === 'Africa' && input.shippingMode === 'Standard Class') {
    legacySlaRiskPct = Math.max(legacySlaRiskPct, 42.5);
  }

  const baseCategoryMarginPct = categoryStats.marginPct;
  const excessDiscountPct = Math.max(0, input.discountPct - 12);
  const legacyNetMarginPct = Number((baseCategoryMarginPct - excessDiscountPct).toFixed(2));
  const legacyNetMarginDollar = Number(
    ((input.orderValue * legacyNetMarginPct) / 100).toFixed(2)
  );

  let legacyAction = `Auto-dispatched to WMS as ${input.shippingMode} (${matrixCell.scheduledDays}d SLA) without pre-flight validation.`;
  let legacyStatus: SimulationOutcome['legacy']['riskStatus'] = 'NOMINAL';
  if (input.paymentMethod === 'TRANSFER' && input.orderValue > 250) {
    legacyStatus = 'FRAUD EXPOSURE';
    legacyAction = `WMS picks & ships $${input.orderValue} TRANSFER order unverified — exposed to 100% historical fraud/cancel concentration ($1.57M leakage pool).`;
  } else if (legacySlaRiskPct >= 75) {
    legacyStatus = 'CRITICAL BREACH';
  } else if (legacySlaRiskPct >= 45 || legacyNetMarginPct < 3) {
    legacyStatus = 'ELEVATED RISK';
  }

  const triggeredRules: TriggeredRule[] = [];
  let effectiveMode: string = input.shippingMode;
  let effectiveSlaLabel = `${matrixCell.scheduledDays.toFixed(1)}d Standard`;
  let pcgeSlaRiskPct = legacySlaRiskPct;
  let effectiveDiscountPct = input.discountPct;
  let adSpendThrottled = false;
  let fraudHoldTriggered = false;

  if (input.shippingMode === 'Same Day' && input.orderHour >= 12) {
    triggeredRules.push({
      ruleId: 'PCGE-R1',
      ruleName: 'Same-Day 11:30 AM Cutoff Gate',
      severity: 'adjusted',
      badgeText: 'AUTO-SHIFTED TO NEXT-DAY / FIRST CLASS',
      actionSummary:
        'Order placed at or after 12:00 cutoff; checkout promise auto-shifted to Next-Day / First Class.',
      rationale:
        '100.0% of all 1,648 Same-Day orders placed between 12:00–23:59 missed SLA vs. 0.0% pre-noon (1,759 orders).',
    });
    effectiveMode = 'Next-Day / First Class (2-Day Validated)';
    effectiveSlaLabel = 'Next Business Day (Re-Anchored)';
    pcgeSlaRiskPct = 8.5;
  }

  if (input.shippingMode === 'First Class') {
    triggeredRules.push({
      ruleId: 'PCGE-R2',
      ruleName: 'Express SLA Re-Calibration',
      severity: 'adjusted',
      badgeText: 'SLA RE-INDEXED TO 2 BUSINESS DAYS',
      actionSummary:
        'Checkout promise re-indexed from 1.0d to 2.0d to match validated carrier rail.',
      rationale:
        'First Class had 100.0% late rate across all 9,602 orders due to 1.0d promise vs. 2.00d actual mean.',
    });
    effectiveMode = 'First Class (2.0d Promise)';
    effectiveSlaLabel = '2.0 Business Days';
    pcgeSlaRiskPct = 11.2;
  } else if (input.shippingMode === 'Second Class') {
    triggeredRules.push({
      ruleId: 'PCGE-R2',
      ruleName: 'Express SLA Re-Calibration',
      severity: 'adjusted',
      badgeText: 'ROUTED TO VALIDATED 2-DAY CARRIER OR RE-LABELED 3–4 DAY STANDARD',
      actionSummary:
        'Routed to validated 2-day carrier tier or re-labeled as 3–4 Day Standard at checkout.',
      rationale:
        'Second Class averaged 4.00d actual transit (79.99% late across 12,256 orders), identical to Standard Class (3.99d).',
    });
    effectiveMode = 'Validated 2-Day Carrier / 3-4d Standard';
    effectiveSlaLabel = '3–4 Days (or Validated 2-Day)';
    pcgeSlaRiskPct = 14.8;
  }

  const projectedMarginPct = baseCategoryMarginPct - Math.max(0, input.discountPct - 12);
  if (input.discountPct > 18 || projectedMarginPct < 3) {
    effectiveDiscountPct = Math.min(input.discountPct, 15);
    triggeredRules.push({
      ruleId: 'PCGE-R3',
      ruleName: 'Unit Margin Floor Lock',
      severity: 'adjusted',
      badgeText: 'DISCOUNT CAPPED AT 15% TO PREVENT NEGATIVE MARGIN',
      actionSummary: `Promo discount capped from ${input.discountPct}% to ${effectiveDiscountPct}% to defend unit economics.`,
      rationale: `Prevents deep-discount margin erosion (projected ${projectedMarginPct.toFixed(1)}% < 3.0% floor; -$2.49M historical loss across 13,293 orders).`,
    });
  }

  if (input.paymentMethod === 'TRANSFER' && input.orderValue > 250) {
    fraudHoldTriggered = true;
    triggeredRules.push({
      ruleId: 'PCGE-R4',
      ruleName: 'TRANSFER Fraud Pre-Hold',
      severity: 'blocked',
      badgeText: 'INSTANT BANK VERIFICATION HOLD BEFORE WMS PICKING',
      actionSummary:
        'Order paused before WMS pick/pack release pending instant bank clearing webhook.',
      rationale:
        '100.0% of all 2,855 Canceled ($744.4K) and Suspected Fraud ($825.9K) orders occurred exclusively on TRANSFER payments.',
    });
  }

  if (input.category === 'Cameras' || input.market === 'Africa') {
    adSpendThrottled = true;
    const reasonParts: string[] = [];
    if (input.category === 'Cameras') reasonParts.push('Cameras category (61.21% late rate)');
    if (input.market === 'Africa') reasonParts.push('Africa corridor (56.55% market / 60.04% Central Africa late rate)');
    triggeredRules.push({
      ruleId: 'PCGE-R5',
      ruleName: 'Campaign Ad-Spend Throttle',
      severity: 'throttled',
      badgeText: 'PAID AD SPEND THROTTLED UNTIL CORRIDOR SLA < 45%',
      actionSummary: `Marketing API webhook pauses paid acquisition bids for ${reasonParts.join(' & ')}.`,
      rationale:
        'Protects CAC payback by withholding promotional spend on high-latency corridors until OTD variance stabilizes below 45%.',
    });
    if (pcgeSlaRiskPct > 35 && input.shippingMode === 'Standard Class') {
      pcgeSlaRiskPct = 34.0;
    }
  }

  const pcgeExcessDiscountPct = Math.max(0, effectiveDiscountPct - 12);
  const pcgeNetMarginPct = Number((baseCategoryMarginPct - pcgeExcessDiscountPct).toFixed(2));
  const pcgeNetMarginDollar = Number(
    ((input.orderValue * pcgeNetMarginPct) / 100).toFixed(2)
  );
  const marginProtectedDollar = Number(
    (pcgeNetMarginDollar - legacyNetMarginDollar).toFixed(2)
  );

  if (
    input.shippingMode === 'Standard Class' &&
    !adSpendThrottled &&
    triggeredRules.length === 0
  ) {
    pcgeSlaRiskPct = matrixCell.lateRatePct;
  }

  let approvalStatus: SimulationOutcome['pcge']['approvalStatus'] = 'APPROVED';
  if (fraudHoldTriggered) {
    approvalStatus = 'VERIFICATION HOLD';
  } else if (triggeredRules.length > 0) {
    approvalStatus = 'GUARDRAIL ADJUSTED';
  }

  let pcgeOpAction = 'Cleared for immediate WMS release — all SLA, margin, and payment guardrails passed.';
  if (fraudHoldTriggered) {
    pcgeOpAction = `WMS pick blocked pending instant TRANSFER verification; ${triggeredRules.length} guardrail(s) enforced.`;
  } else if (triggeredRules.length > 0) {
    pcgeOpAction = `${triggeredRules.map((r) => r.badgeText).join(' + ')}. Released cleanly to WMS.`;
  }

  const webhookPayload = {
    engine: 'PCGE-Middleware-Rules-v1',
    event: 'order.preflight.evaluated',
    decision: approvalStatus,
    input_context: {
      category: input.category,
      market: input.market,
      requested_mode: input.shippingMode,
      order_hour_utc: input.orderHour,
      requested_discount_pct: input.discountPct,
      payment_method: input.paymentMethod,
      order_value_usd: input.orderValue,
    },
    guardrail_actions: triggeredRules.map((r) => ({
      rule_id: r.ruleId,
      action: r.badgeText,
      severity: r.severity,
    })),
    enforced_parameters: {
      checkout_shipping_mode: effectiveMode,
      checkout_sla_promise: effectiveSlaLabel,
      wms_pick_release: !fraudHoldTriggered,
      approved_discount_pct: effectiveDiscountPct,
      paid_ad_throttle_active: adSpendThrottled,
    },
    projected_outcomes: {
      legacy_sla_breach_risk_pct: Number(legacySlaRiskPct.toFixed(1)),
      pcge_sla_breach_risk_pct: Number(pcgeSlaRiskPct.toFixed(1)),
      net_margin_usd: pcgeNetMarginDollar,
      margin_saved_usd: marginProtectedDollar,
    },
  };

  return {
    legacy: {
      slaBreachRiskPct: Number(legacySlaRiskPct.toFixed(1)),
      promisedSlaDays: matrixCell.scheduledDays,
      expectedActualDays: matrixCell.actualDaysMean,
      netMarginPct: legacyNetMarginPct,
      netMarginDollar: legacyNetMarginDollar,
      operationalAction: legacyAction,
      riskStatus: legacyStatus,
    },
    pcge: {
      slaBreachRiskPct: Number(pcgeSlaRiskPct.toFixed(1)),
      effectiveSlaLabel,
      effectiveShippingMode: effectiveMode,
      effectiveDiscountPct,
      netMarginPct: pcgeNetMarginPct,
      netMarginDollar: pcgeNetMarginDollar,
      marginProtectedDollar,
      operationalAction: pcgeOpAction,
      approvalStatus,
      triggeredRules,
      webhookPayload,
    },
  };
}
