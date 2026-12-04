# Playwell Campaign Guardrail Engine (PCGE)

Executive Business Intelligence dashboard, pre-flight campaign guardrail simulator, data hygiene audit suite, and automated executive report generator built with React, TypeScript, Tailwind CSS, and Recharts.

## Workspaces

- **Fulfilment BI**: Audited order-level metrics (`65,752` total orders, `62,897` active fulfillable orders across `172,765` active line items), multi-dimensional cross-filtering, Shipping Mode SLA alignment, Same-Day noon cutoff analysis, and category/region breakdowns.
- **Guardrail Simulator**: Deterministic 5-rule decision engine comparing Legacy vs. Guardrail-Protected performance with live parameter tuning and webhook payload preview.
- **Hygiene Audit**: Documentation of 5 structural data traps resolved during preparation, zero-signal field verification, analytical boundaries, and live CSV/JSON slice auditing.
- **Executive Deck**: Interactive 8-slide presenter with speaker notes, Q&A preparation, and live PDF export with embedded dashboard snapshots and dynamic QR code.

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The production bundle is emitted to `dist/`, and the static 8-slide presentation PDF is generated in `public/submission_deliverables/Playwell_CaseQuest_Round2_Submission.pdf`.
