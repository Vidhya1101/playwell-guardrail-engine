import { useState } from 'react';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { GuardrailSimulator } from './components/GuardrailSimulator';
import { HygieneAudit } from './components/HygieneAudit';

type WorkspaceId = 'bi' | 'simulator' | 'audit';

const WORKSPACES: { id: WorkspaceId; label: string }[] = [
  { id: 'bi', label: 'Fulfilment Audit' },
  { id: 'simulator', label: 'Dispatch Check' },
  { id: 'audit', label: 'Data Cleaning Log' },
];

export default function App() {
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>('bi');

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1F1E1C] flex flex-col">
      <header className="sticky top-0 z-30 bg-[#F8F6F1]/95 backdrop-blur-sm border-b border-[#D8D2C5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveWorkspace('bi')}
            className="font-editorial text-2xl sm:text-[28px] leading-none tracking-tight text-[#1F1E1C] hover:text-[#C85A32] transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Playwell Operations Ledger
          </button>

          <nav
            aria-label="Primary Views"
            className="hidden md:flex items-center gap-8 text-sm"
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
                      ? 'border-[#C85A32] text-[#1F1E1C] font-semibold'
                      : 'border-transparent text-[#57534E] font-medium hover:text-[#1F1E1C]'
                  }`}
                >
                  {ws.label}
                </button>
              );
            })}
          </nav>
        </div>

        <nav
          aria-label="Mobile Views"
          className="md:hidden border-t border-[#D8D2C5] px-5 py-2 flex items-center gap-6 overflow-x-auto"
        >
          {WORKSPACES.map((ws) => {
            const isActive = activeWorkspace === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setActiveWorkspace(ws.id)}
                className={`py-1.5 border-b-2 text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#C85A32] text-[#1F1E1C] font-semibold'
                    : 'border-transparent text-[#57534E] font-medium'
                }`}
              >
                {ws.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 pt-6 pb-20">
        <div className="pb-6 border-b border-[#D8D2C5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#57534E]">
          <span>2015–2018 Order &amp; Shipping Audit • 65,752 Orders</span>
          <span className="font-mono tabular-nums">
            62,897 Active Orders · 172,765 Active Line Items · 2,855 Excluded
          </span>
        </div>

        {activeWorkspace === 'bi' && <ExecutiveDashboard />}
        {activeWorkspace === 'simulator' && <GuardrailSimulator />}
        {activeWorkspace === 'audit' && <HygieneAudit />}
      </main>

      <footer className="border-t border-[#D8D2C5] bg-[#EDE9DF]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>Playwell Operations Ledger · 2015–2018 Order &amp; Shipping Audit</span>
          <span className="font-mono tabular-nums">
            65,752 Unique Orders · 180,519 Raw Records · Bounded Scenario Governance
          </span>
        </div>
      </footer>
    </div>
  );
}
