import { useState } from 'react';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { GuardrailSimulator } from './components/GuardrailSimulator';
import { HygieneAudit } from './components/HygieneAudit';

type WorkspaceId = 'bi' | 'simulator' | 'audit';

const WORKSPACES: { id: WorkspaceId; label: string; rubricNote: string }[] = [
  { id: 'bi', label: 'Fulfilment BI', rubricNote: 'TAF 50 Pts · Executive BI Dashboard' },
  { id: 'simulator', label: 'Guardrail Simulator', rubricNote: 'MATRIX MVP · Live Decision Engine' },
  { id: 'audit', label: 'Hygiene Audit', rubricNote: 'TAF & MATRIX · 5 Traps & Boundaries' },
];

export default function App() {
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>('bi');

  const activeMeta = WORKSPACES.find((w) => w.id === activeWorkspace)!;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0F172A]/95 backdrop-blur-sm border-b border-[#334155]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveWorkspace('bi')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-100 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Playwell Guardrail Engine
          </button>

          <nav
            aria-label="Primary Workspaces"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {WORKSPACES.map((ws) => {
              const isActive = activeWorkspace === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setActiveWorkspace(ws.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-emerald-400 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600'
                  }`}
                >
                  {ws.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeWorkspace !== 'simulator' ? (
              <button
                type="button"
                onClick={() => setActiveWorkspace('simulator')}
                className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Run Simulator
              </button>
            ) : (
              <div className="hidden sm:block w-[118px] shrink-0" aria-hidden="true" />
            )}
          </div>
        </div>

        <nav
          aria-label="Mobile Workspaces"
          className="md:hidden border-t border-[#334155] px-4 py-2 flex items-center gap-2 overflow-x-auto"
        >
          {WORKSPACES.map((ws) => {
            const isActive = activeWorkspace === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setActiveWorkspace(ws.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'bg-[#1E293B] text-slate-300'
                }`}
              >
                {ws.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
          <div>
            <span className="text-slate-200 font-medium">
              Playwell Campaign Guardrail Engine (PCGE) — Executive BI &amp; Decision Command Center
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <span>YUKTA 2026 | CaseQuest</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">{activeMeta.rubricNote}</span>
          </div>
        </div>

        {activeWorkspace === 'bi' && <ExecutiveDashboard />}
        {activeWorkspace === 'simulator' && <GuardrailSimulator />}
        {activeWorkspace === 'audit' && <HygieneAudit />}
      </main>

      <footer className="border-t border-[#334155] bg-[#0F172A]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            YUKTA 2026 CaseQuest (Round 2: DataQuest) · TAPMI Analytics Forum (TAF) &amp; MATRIX
          </span>
          <span className="font-mono tabular-nums">
            Ground-Truth Audited · 65,752 Orders · 180,519 Records · Bounded Scenario Governance
          </span>
        </div>
      </footer>
    </div>
  );
}
