import type { LogEntry } from './InferenceEngine';
import type { WorkingMemory } from './WorkingMemory';

export interface ReportItem {
  id: string;
  title: string;
  description: string;
  status: 'PASS' | 'FAIL' | 'ADVISORY' | 'INFO';
  legalRef: string;
  values?: Record<string, any>;
}

export interface ReportContent {
  complianceStatus: 'APPROVED' | 'REJECTED' | 'ADVISORY';
  riskItems: ReportItem[];
  zoningItems: ReportItem[];
  safetyItems: ReportItem[];
  infrastructureItems: ReportItem[];
}

/** Helper: format a number safely, never returning NaN or undefined */
function fmt(val: any, decimals = 2): string {
  const n = Number(val);
  if (val === undefined || val === null || isNaN(n)) return '—';
  return n.toFixed(decimals);
}

function pct(val: any): string {
  const n = Number(val);
  if (val === undefined || val === null || isNaN(n)) return '—';
  return (n * 100).toFixed(1) + '%';
}

/**
 * Generate human-readable descriptions with actual threshold values from Working Memory.
 */
function buildDescription(log: LogEntry, memory: WorkingMemory): string {
  // Always use the fully formatted rejection reason if the InferenceEngine provided one
  if (log.rejection_reason) {
    return log.rejection_reason;
  }

  const vals = log.actions_taken;

  // --- Zoning descriptions with thresholds ---
  if (vals['rejection_reason_gc']) {
    return `Ground coverage ${pct(memory.calculated_ground_coverage)} exceeds maximum ${pct(memory.max_ground_coverage)} for ${memory.zone_class}`;
  }
  if (vals['rejection_reason_pr']) {
    return `Plot ratio ${fmt(memory.calculated_plot_ratio)} exceeds maximum ${fmt(memory.max_plot_ratio)} for ${memory.zone_class}`;
  }
  if (vals['rejection_reason_fl']) {
    return `Floor count (${memory.floors}) exceeds maximum allowed (${memory.max_floors ?? '—'}) for ${memory.zone_class}`;
  }
  if (vals['rejection_reason_ps']) {
    return `Plot size (${fmt(memory.plot_size_acre)} acres) is below minimum (${fmt(memory.min_plot_size_acre)} acres) for ${memory.zone_class}`;
  }
  if (vals['rejection_reason_use']) {
    return String(vals['rejection_reason_use']);
  }

  // --- Zone constraint settings (PASS items) ---
  if (vals['max_plot_ratio'] !== undefined && vals['max_ground_coverage'] !== undefined) {
    const uses = vals['allowed_uses'];
    const usesStr = Array.isArray(uses) ? uses.join(', ') : '';
    return `Zone limits applied — Max PR: ${vals['max_plot_ratio']}, Max GC: ${pct(vals['max_ground_coverage'])}${usesStr ? '. Allowed uses: ' + usesStr : ''}`;
  }

  // --- Safety descriptions with thresholds ---
  if (vals['rejection_reason_staircase']) {
    return `Staircase width: ${fmt(memory.staircase_width_m, 1)}m. Minimum required: 0.9m for residential buildings.`;
  }
  if (vals['rejection_reason_nostair']) {
    return `Building has ${memory.floors} floors but no staircase provided. At least one staircase is required.`;
  }
  if (vals['rejection_reason_escape']) {
    return `Escape routes provided: ${memory.escape_routes}. Minimum required: 2 for buildings over 2 storeys.`;
  }
  if (vals['rejection_reason_ceiling']) {
    return `Ceiling height: ${fmt(memory.ceiling_height_m, 1)}m. Minimum required: 2.4m for habitable rooms.`;
  }
  if (vals['rejection_reason_vent']) {
    return `Ventilation ratio: ${pct(memory.ventilation_ratio)}. Window area must be ≥ 10% of floor area (you have ${fmt(memory.window_area_sqm, 1)} sq.m for ${fmt(memory.total_floor_area, 0)} sq.m floor).`;
  }
  if (vals['rejection_reason_safety_exit']) {
    return `Exit width: ${fmt(memory.exit_width_m, 1)}m. Minimum required: 1.5m for occupancy above 100.`;
  }
  if (vals['lift_required'] === true) {
    return `At least one passenger lift is required for buildings exceeding 6 storeys (yours: ${memory.floors}).`;
  }
  if (vals['structural_cert'] === 'Mandatory') {
    return `Structural certification mandatory for buildings with ${memory.floors} or more floors.`;
  }
  if (vals['fire_sprinklers'] === 'Required') {
    return `Fire sprinklers required for buildings with ${memory.occupancy}+ occupants and ${memory.floors}+ storeys.`;
  }

  // --- Infrastructure descriptions ---
  if (vals['parking_bays_required'] !== undefined) {
    return `${vals['parking_bays_required']} parking bays required (1 per 50 sq.m of ${fmt(memory.total_floor_area, 0)} sq.m commercial floor area)`;
  }
  if (vals['fire_hydrant'] === 'Required') {
    return `Fire hydrant required for buildings exceeding 1,000 sq.m total floor area (yours: ${fmt(memory.total_floor_area, 0)} sq.m)`;
  }
  if (vals['solar_heating'] === 'Mandatory') {
    return `Solar water heating mandatory for residential buildings with ${memory.units}+ units`;
  }
  if (vals['rainwater_harvesting'] === 'Required') {
    return `Rainwater harvesting required for roof area > 100 sq.m (yours: ${fmt(memory.roof_area_sqm, 0)} sq.m)`;
  }
  if (vals['min_water_storage_liters'] !== undefined) {
    const min = Number(vals['min_water_storage_liters']);
    const provided = Number(memory.water_storage_provided_liters) || 0;
    if (provided >= min) {
      return `Water storage: ${provided}L provided (minimum: ${min}L for ${memory.occupancy} occupants). ✓ Sufficient.`;
    }
    return `Water storage: ${provided}L provided but minimum is ${min}L (${memory.occupancy} occupants × 150L). Shortfall of ${min - provided}L.`;
  }
  if (vals['accessible_parking_bays'] !== undefined) {
    return `${vals['accessible_parking_bays']} accessible parking bay(s) required by disability code`;
  }
  if (vals['sewer_connection'] === 'Required') {
    return `Sewer connection and NEMA approval required for plots exceeding 300 sq.m`;
  }

  // --- Risk items ---
  if (vals['riparian_status'] === 'BLOCKED') {
    return 'Property is on designated riparian land. Development is prohibited.';
  }
  if (vals['flood_risk_status'] === 'HIGH_RISK') {
    return `Property is in flood zone: ${memory.flood_zone_name}. Special engineering assessment required.`;
  }

  // --- Fallback ---
  if (log.status === 'FAIL') return 'Violation detected';
  if (log.status === 'PASS') return 'Requirement met';
  return 'Advisory Note';
}

export class ExplanationModule {
  static generateReport(memory: WorkingMemory, logs: LogEntry[]): ReportContent {
    let complianceStatus: 'APPROVED' | 'REJECTED' | 'ADVISORY' = 'APPROVED';

    const riskItems: ReportItem[] = [];
    const zoningItems: ReportItem[] = [];
    const safetyItems: ReportItem[] = [];
    const infrastructureItems: ReportItem[] = [];

    logs.forEach((log) => {
      if (log.status === 'FAIL') {
        complianceStatus = 'REJECTED';
      } else if (log.status === 'ADVISORY' && complianceStatus !== 'REJECTED') {
        complianceStatus = 'ADVISORY';
      }

      const item: ReportItem = {
        id: log.rule_id,
        title: log.description,
        description: buildDescription(log, memory),
        status: log.status,
        legalRef: log.legal_ref,
        values: log.actions_taken
      };

      if (log.module === 'Risk') {
        riskItems.push(item);
      } else if (log.module === 'Zoning') {
        zoningItems.push(item);
      } else if (log.module === 'Safety') {
        safetyItems.push(item);
      } else if (log.module === 'Infrastructure') {
        infrastructureItems.push(item);
      }
    });

    return {
      complianceStatus,
      riskItems,
      zoningItems,
      safetyItems,
      infrastructureItems
    };
  }
}
