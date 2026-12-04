# Playwell Campaign Guardrail Engine

Interactive fulfilment analytics dashboard, pre-flight order guardrail simulator, and data hygiene audit suite built with React, TypeScript, Tailwind CSS, and Recharts.

**Live Application:** https://playwell-guardrail-engine.vercel.app

## Overview

Playwell Campaign Guardrail Engine (PCGE) diagnoses structural delivery delays, order-hour cutoff cliffs, payment fraud concentration, and discount margin leakage across Playwell's order ledger (`180,519` raw line items deduplicated into `65,752` unique orders and `62,897` active fulfillable orders), and enforces five deterministic pre-flight rules before orders reach warehouse picking or paid acquisition campaigns scale.

## Workspaces

- **Fulfilment Audit (BI):** Audited order-level (`62,897`) and item-level (`172,765`) metrics, multi-dimensional Market × Shipping Mode cross-filtering, Shipping Mode SLA gap analysis, Same-Day 12:00 PM cutoff tracking, `TRANSFER` fraud/cancellation concentration, and category/corridor delay breakdowns.
- **Guardrail Simulator (Dispatch Check):** Deterministic 5-rule pre-flight decision engine comparing un-gated checkout execution against guardrail-protected outcomes with interactive parameter tuning and live REST webhook JSON payload output.
- **Hygiene Audit (Data Cleaning Log):** Summary of 5 structural data traps resolved during preparation, Pearson correlation verification rejecting 4 zero-signal synthetic decoy columns (`|r| <= 0.0052`), explicit dataset boundaries, and an interactive CSV/JSON slice validator.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling & Visualisation:** Tailwind CSS, Recharts
- **Deployment:** Vercel

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The production bundle compiles cleanly into `dist/`.
