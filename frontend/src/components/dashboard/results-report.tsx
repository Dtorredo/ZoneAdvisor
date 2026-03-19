import { useState, useRef } from 'react'
import { ChevronDown, Download } from 'lucide-react'

interface ResultsReportProps {
  results: any
  info: any
  isLoading: boolean
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    PASS: 'text-green-700 bg-green-50 border border-green-200',
    FAIL: 'text-red-700 bg-red-50 border border-red-200',
    ADVISORY: 'text-amber-700 bg-amber-50 border border-amber-200',
    INFO: 'text-slate-700 bg-slate-50 border border-slate-200',
    WARNING: 'text-amber-700 bg-amber-50 border border-amber-200',
  }
  const statusText: Record<string, string> = {
    PASS: '✓ PASS',
    FAIL: '✗ FAIL',
    ADVISORY: '⚠ ADVISORY',
    INFO: 'ℹ INFO',
    WARNING: '⚠ WARNING',
  }
  const key = Object.keys(variants).includes(status) ? status : 'INFO'
  return <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${variants[key]}`}>{statusText[key]}</span>
}

function RuleCard({ rule }: { rule: any }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white rounded-lg p-4 border border-slate-100 hover:shadow-sm transition-shadow duration-200">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left flex items-start justify-between gap-3 group"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h4 className="text-sm font-semibold text-slate-900 group-hover:text-slate-700 transition-colors">
              {rule.title}
            </h4>
            <StatusBadge status={rule.status} />
          </div>
          <p className="text-xs text-slate-500 line-clamp-2">{rule.message}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 mt-1 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
          <p className="text-sm text-slate-600">{rule.message}</p>
          <div className="text-xs text-slate-400 border-l-2 border-slate-200 pl-3">
            Ref: {rule.reference}
          </div>
        </div>
      )}
    </div>
  )
}

function CategorySection({ category, rules }: { category: string; rules: any[] }) {
  const [expanded, setExpanded] = useState(true)
  if (!rules || rules.length === 0) return null

  return (
    <div className="space-y-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-100"
      >
        <h3 className="text-sm font-bold text-slate-900">{category}</h3>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div className="space-y-2 pl-2">
          {rules.map((rule: any, idx: number) => (
            <RuleCard key={idx} rule={rule} />
          ))}
        </div>
      )}
    </div>
  )
}

/** Generate a downloadable PDF-like HTML report */
function generatePrintableContent(results: any) {
  return results.details.map((section: any) => `
    <div class="mb-8">
      <h3 style="font-size: 14px; margin: 16px 0 8px; padding: 8px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-weight: 800; text-transform: uppercase;">
        ${section.category}
      </h3>
      <div style="padding-left: 8px;">
        ${section.rules.map((rule: any) => `
          <div style="margin-bottom: 12px; padding: 12px; border: 1px solid #f1f5f9; border-radius: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <h4 style="font-size: 13px; font-weight: 700;">${rule.title}</h4>
              <span style="font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 9999px; 
                ${rule.status === 'FAIL' ? 'color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca;' : 
                  rule.status === 'PASS' ? 'color: #15803d; background: #f0fdf4; border: 1px solid #bcf0da;' : 
                  'color: #334155; background: #f8fafc; border: 1px solid #e2e8f0;'}">
                ${rule.status}
              </span>
            </div>
            <p style="font-size: 12px; color: #475569; margin-bottom: 6px;">${rule.message}</p>
            <p style="font-size: 10px; color: #94a3b8; font-style: italic;">Ref: ${rule.reference}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function downloadReport(results: any, info: any) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>ZoningAdvisor Report — ${info?.lrNumber || 'Assessment'}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 40px; max-width: 850px; margin: 0 auto; line-height: 1.5; }
        .header-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e2e8f0; }
        .status-header { display: inline-block; padding: 6px 16px; border-radius: 9999px; font-weight: 800; font-size: 14px; margin-bottom: 20px; }
        .violation { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
        .compliance { background: #f0fdf4; color: #15803d; border: 1px solid #bcf0da; }
        .advisory { background: #fffbeb; color: #b45309; border: 1px solid #fef3c7; }
        .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
        .watermark { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 10px; }
        @media print { body { padding: 20px; } .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="header-bar">
        <div>
          <h1 style="font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">ZoningAdvisor</h1>
          <p style="font-size: 12px; color: #64748b;">Nairobi Building Code 2024 · Expert Compliance Analysis</p>
        </div>
        <div style="text-align: right;">
          <p style="font-size: 12px; font-weight: 600;">Date: ${new Date().toLocaleDateString()}</p>
          <p style="font-size: 12px; color: #64748b;">Ref: ZON-${Date.now().toString().slice(-6)}</p>
        </div>
      </div>

      <div class="status-header ${results.status === 'violation' ? 'violation' : results.status === 'compliance' ? 'compliance' : 'advisory'}">
        ${results.status === 'violation' ? '🚫 VIOLATION REPORT' : results.status === 'compliance' ? '✅ COMPLIANCE CERTIFICATE' : '⚠ ADVISORY REPORT'}
      </div>

      <div>
        ${generatePrintableContent(results)}
      </div>

      <div class="footer">
        <div>
          <p style="text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; margin-bottom: 4px;">Project LR Number</p>
          <p style="font-size: 14px; color: #0f172a; font-weight: 600;">${info?.lrNumber || 'N/A'}</p>
        </div>
        <div style="text-align: right;">
          <p style="text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; margin-bottom: 4px;">System Verification</p>
          <p style="font-size: 14px; color: #0f172a; font-weight: 600;">Nairobi County Integrated System</p>
        </div>
      </div>

      <div class="watermark">
        <p>This report was generated by ZoningAdvisor Expert System.</p>
        <p>For official compliance certification, submit to Nairobi City County Planning Department.</p>
      </div>
    </body>
    </html>
  `)

  printWindow.document.close()
  setTimeout(() => {
    printWindow.print()
  }, 500)
}

export default function ResultsReport({ results, info, isLoading }: ResultsReportProps) {
  const reportRef = useRef<HTMLDivElement>(null)

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin mx-auto"></div>
            <p className="text-slate-500 font-medium">Running inference engine...</p>
          </div>
        </div>
      ) : !results ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
              <span className="text-2xl">📋</span>
            </div>
            <p className="text-slate-500 font-medium">Awaiting Submission</p>
            <p className="text-xs text-slate-400 max-w-[250px] mx-auto">Fill out the project assessment form to verify compliance against Nairobi ordinances.</p>
          </div>
        </div>
      ) : (
        <div ref={reportRef} className="space-y-8">
          {/* Header */}
          <div className="border-b border-slate-100 pb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-slate-900">Analysis Report</h2>
              <div className="flex items-center gap-3">
                <div className={`px-4 py-2 rounded-full text-sm font-bold ${
                  results.status === 'violation'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : results.status === 'compliance'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {results.status === 'violation' ? '🚫 Violation Report' : results.status === 'compliance' ? '✅ Compliance Certificate' : '⚠ Advisory Report'}
                </div>
                <button
                  onClick={() => downloadReport(results, info)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors shadow-sm"
                  title="Download / Print Report"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-400">Generated on {new Date().toLocaleDateString()}</p>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {results.details.map((section: any, idx: number) => (
              <CategorySection key={idx} category={section.category} rules={section.rules} />
            ))}
          </div>

          {/* Footer */}
          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-medium">Project LR Number</p>
                <p className="text-sm font-semibold text-slate-900">{info?.lrNumber || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-medium">Assessment Ref</p>
                <p className="text-sm font-semibold text-slate-900 font-mono">ZON-{Date.now().toString().slice(-6)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
