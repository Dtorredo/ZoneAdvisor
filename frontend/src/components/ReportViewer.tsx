import React from 'react';
import type { ReportContent, ReportItem } from '../engine/ExplanationModule';

interface ReportViewerProps {
  report: ReportContent | null;
  reset: () => void;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ report, reset }) => {
  if (!report) {
    return (
      <div className="flex-1 min-w-[320px] lg:min-w-[500px] flex items-center justify-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl shadow-slate-200/50 dark:shadow-none min-h-[500px] animate-[popIn_0.8s_ease-out_0.2s_both]">
        <div className="text-center text-slate-400 dark:text-slate-500">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-xl font-medium mb-2 font-['Outfit']">Awaiting Submission</h3>
          <p className="text-sm">Fill out the project details to generate a compliance report.</p>
        </div>
      </div>
    );
  }

  const renderSection = (title: string, items: ReportItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-8">
        <h4 className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 pl-3 border-l-4 border-blue-500 font-['Outfit']">
          {title} Verification
        </h4>
        <div className="space-y-3">
          {items.map(item => {
            const isPass = item.status === 'PASS';
            const isFail = item.status === 'FAIL';
            
            const borderClass = isPass ? 'border-l-emerald-500' : isFail ? 'border-l-red-500' : 'border-l-amber-500';
            const badgeBg = isPass ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 
                            isFail ? 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400' : 
                            'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400';

            return (
              <div key={item.id} className={`bg-white dark:bg-slate-800 border-y border-r border-l-4 border-slate-200 dark:border-slate-700 ${borderClass} rounded-xl p-5 hover:-translate-y-0.5 hover:shadow-md transition-all`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-slate-900 dark:text-white leading-tight">{item.title}</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${badgeBg}`}>
                    {item.status}
                  </span>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  {item.description}
                </div>
                {Object.keys(item.values || {}).length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg font-mono text-xs text-slate-700 dark:text-slate-300 mb-3 overflow-x-auto">
                    {Object.entries(item.values!).map(([k, v]) => (
                      <div key={k} className="mb-1 last:mb-0">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{k}</span>:{' '}
                        {Array.isArray(v) ? v.join(', ') : JSON.stringify(v)}
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-500 font-medium">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Ref: {item.legalRef}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const isApproved = report.complianceStatus === 'APPROVED';
  const isRejected = report.complianceStatus === 'REJECTED';
  
  const statusBadgeClass = isApproved 
    ? "bg-emerald-100 border-emerald-500 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" 
    : isRejected 
      ? "bg-red-100 border-red-500 text-red-600 dark:bg-red-500/20 dark:text-red-400"
      : "bg-amber-100 border-amber-500 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400";

  return (
    <div className="flex-1 w-full lg:min-w-[500px] flex flex-col bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none animate-[popIn_0.8s_ease-out_0.2s_both]">
      <div className="text-center mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 font-['Outfit']">Expert System Analysis</h2>
        <div className={`inline-block px-5 py-2 border rounded-full font-bold uppercase tracking-wider text-sm ${statusBadgeClass}`}>
          {isApproved ? "Compliance Certificate" : isRejected ? "Violation Report" : "Advisory Report"}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-2">
        {renderSection('Zoning & Density', report.zoningItems)}
        {renderSection('Life Safety', report.safetyItems)}
        {renderSection('Infrastructure', report.infrastructureItems)}
      </div>

      <button onClick={reset} className="w-full mt-6 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 active:scale-[0.98]">
        Evaluate Another Proposal
      </button>
    </div>
  );
};
