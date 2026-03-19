import React, { useState } from 'react';
import type { WorkingMemory } from '../engine/WorkingMemory';
import { createInitialMemory, updateMemoryCalculations } from '../engine/WorkingMemory';
import { InferenceEngine } from '../engine/InferenceEngine';
import { ExplanationModule } from '../engine/ExplanationModule';
import type { ReportContent } from '../engine/ExplanationModule';

interface WizardFormProps {
  onReportGenerated: (report: ReportContent, logs: any[]) => void;
}

export const WizardForm: React.FC<WizardFormProps> = ({ onReportGenerated }) => {
  const [facts, setFacts] = useState<WorkingMemory>(createInitialMemory());

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    let parsedValue: any = value;
    if (type === 'number') {
      parsedValue = parseFloat(value) || 0;
    } else if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
    }

    setFacts(prev => ({ ...prev, [name]: parsedValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluatedMemory = updateMemoryCalculations({ ...facts });
    
    const engine = new InferenceEngine();
    const { logs } = engine.run(evaluatedMemory);
    
    const report = ExplanationModule.generateReport(evaluatedMemory, logs);
    onReportGenerated(report, logs);
  };

  // Common input classes
  const inputClass = "w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200";
  const labelClass = "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2";

  return (
    <div className="flex-1 w-full md:min-w-[400px] bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none animate-[popIn_0.8s_ease-out]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 font-['Outfit']">Project Details</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Enter your proposed building facts to verify compliance against Nairobi ordinances.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>LR Number</label>
            <input type="text" name="lr_number" value={facts.lr_number} onChange={handleChange} required placeholder="e.g. 209/1234" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Zone Classification</label>
            <select name="zone_class" value={facts.zone_class} onChange={handleChange} required className={inputClass}>
              <option value="">Select Zone...</option>
              <option value="Zone 1A">Zone 1A (Core CBD)</option>
              <option value="Zone 3">Zone 3 (Westlands CBD)</option>
              <option value="Zone 4">Zone 4 (Spring Valley / Kilimani)</option>
              <option value="Zone 5">Zone 5 (Lavington)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Intended Land Use</label>
            <select name="land_use" value={facts.land_use} onChange={handleChange} className={inputClass}>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Light Industry">Light Industry</option>
              <option value="Mixed-Use">Mixed-Use</option>
              <option value="Public">Public</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Is plot sewered?</label>
            <select name="on_sewer" value={facts.on_sewer.toString()} onChange={(e) => setFacts(p => ({...p, on_sewer: e.target.value === 'true'}))} className={inputClass}>
              <option value="true">Yes, connected to sewer</option>
              <option value="false">No (Septic/Unsewered)</option>
            </select>
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800 my-4" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Plot Size (sq.m)</label>
            <input type="number" name="plot_size_sqm" value={facts.plot_size_sqm || ''} onChange={handleChange} required min="1" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Ground Coverage (sq.m)</label>
            <input type="number" name="ground_coverage_sqm" value={facts.ground_coverage_sqm || ''} onChange={handleChange} required min="1" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Total Floor Area (sq.m)</label>
            <input type="number" name="total_floor_area" value={facts.total_floor_area || ''} onChange={handleChange} required min="1" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Number of Floors</label>
            <input type="number" name="floors" value={facts.floors || ''} onChange={handleChange} required min="1" className={inputClass} />
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800 my-4" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Estimated Occupancy</label>
            <input type="number" name="occupancy" value={facts.occupancy || ''} onChange={handleChange} required min="1" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Escape Routes Count</label>
            <input type="number" name="escape_routes" value={facts.escape_routes ?? ''} onChange={handleChange} required min="0" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Staircase Width (m)</label>
            <input type="number" step="0.01" name="staircase_width_m" value={facts.staircase_width_m || ''} onChange={handleChange} required min="0" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Fire Exit Width (m)</label>
            <input type="number" step="0.01" name="exit_width_m" value={facts.exit_width_m || ''} onChange={handleChange} required min="0" className={inputClass} />
          </div>
        </div>

        <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-500/30 transition-all duration-200 active:scale-[0.98]">
          Verify Compliance Structure
        </button>
      </form>
    </div>
  );
};
