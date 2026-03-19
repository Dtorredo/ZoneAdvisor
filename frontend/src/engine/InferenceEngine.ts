import type { WorkingMemory, FactValue } from './WorkingMemory';
import zoningRulesData from '../knowledge/zoning_rules.json';
import safetyRulesData from '../knowledge/safety_rules.json';
import infrastructureRulesData from '../knowledge/infrastructure_rules.json';
import riskRulesData from '../knowledge/risk_rules.json';

export interface Condition {
  field: string;
  operator: '==' | '>' | '>=' | '<' | '<=' | '!=' | 'not_in';
  value?: FactValue | any;
  value_ref?: string;
}

export interface Action {
  field: string;
  set?: FactValue | any;
  set_formula?: string; 
}

export interface Rule {
  rule_id: string;
  module: string;
  description: string;
  priority: number;
  conditions: Condition[];
  actions: Action[];
  legal_ref: string;
}

export interface LogEntry {
  rule_id: string;
  module: string;
  description: string;
  legal_ref: string;
  actions_taken: Record<string, any>;
  status: 'PASS' | 'FAIL' | 'ADVISORY' | 'INFO';
  rejection_reason?: string;
}

export class InferenceEngine {
  private rules: Rule[];

  constructor() {
    this.rules = [
      ...(riskRulesData as Rule[]),         
      ...(safetyRulesData as Rule[]),       
      ...(zoningRulesData as Rule[]),       
      ...(infrastructureRulesData as Rule[])
    ].sort((a, b) => a.priority - b.priority);
  }

  evaluateConditions(conditions: Condition[], memory: WorkingMemory): boolean {
    for (const cond of conditions) {
      const factValue = memory[cond.field];
      
      let compareValue = cond.value;
      if (cond.value_ref && (memory[cond.value_ref] !== undefined && memory[cond.value_ref] !== null)) {
        compareValue = memory[cond.value_ref];
      }

      if (factValue === undefined || factValue === null) return false;

      if (cond.value_ref && (compareValue === 0 || compareValue === undefined)) {
          return false;
      }

      switch (cond.operator) {
        case '==': if (factValue !== compareValue) return false; break;
        case '!=': if (factValue === compareValue) return false; break;
        case '>': if (Number(factValue) <= Number(compareValue)) return false; break;
        case '>=': if (Number(factValue) < Number(compareValue)) return false; break;
        case '<': if (Number(factValue) >= Number(compareValue)) return false; break;
        case '<=': if (Number(factValue) > Number(compareValue)) return false; break;
        case 'not_in':
          if (Array.isArray(compareValue) && compareValue.includes(factValue as string)) return false;
          break;
        default: return false;
      }
    }
    return true;
  }

  evaluateFormula(formula: string, facts: WorkingMemory): any {
    try {
      const fn = new Function('Math', 'facts', `with(facts) { return ${formula}; }`);
      return fn(Math, facts);
    } catch (e) {
      return null;
    }
  }

  private processTemplate(template: string, facts: WorkingMemory): string {
    return template.replace(/\$\{(.+?)\}/g, (_, expression) => {
      try {
        const fn = new Function('facts', `with(facts) { return ${expression}; }`);
        return fn(facts);
      } catch (e) {
        return 'N/A';
      }
    });
  }

  run(initialMemory: WorkingMemory): { memory: WorkingMemory, logs: LogEntry[] } {
    let memory = { ...initialMemory };
    const logs: LogEntry[] = [];
    const firedRules = new Set<string>();

    let changed = true;
    while (changed) {
      changed = false;
      for (const rule of this.rules) {
        if (firedRules.has(rule.rule_id)) continue;

        if (this.evaluateConditions(rule.conditions, memory)) {
          const actionsTaken: Record<string, any> = {};
          
          delete memory['risk_status'];
          delete memory['zoning_status'];
          delete memory['safety_status'];
          delete memory['infrastructure_status'];

          rule.actions.forEach(action => {
            let valueToSet: any;
            if (action.set !== undefined) {
              valueToSet = action.set;
            } else if (action.set_formula !== undefined) {
              valueToSet = this.evaluateFormula(action.set_formula, memory);
            }

            if (typeof valueToSet === 'string' && valueToSet.includes('${')) {
                valueToSet = this.processTemplate(valueToSet, memory);
            }

            memory[action.field] = valueToSet;
            actionsTaken[action.field] = valueToSet;
          });

          let status: LogEntry['status'] = 'INFO';
          let rejection_reason: string | undefined = undefined;

          if (memory['risk_status'] === 'FAIL' || memory['safety_status'] === 'FAIL' || memory['zoning_status'] === 'FAIL' || memory['infrastructure_status'] === 'FAIL') {
            status = 'FAIL';
            const reasonKey = Object.keys(actionsTaken).find(k => k.startsWith('rejection_reason'));
            if (reasonKey) rejection_reason = actionsTaken[reasonKey];
          } else if (rule.module === 'Infrastructure') {
            status = 'ADVISORY';
          } else if (rule.priority === 2) { 
            status = 'PASS';
          }

          logs.push({
            rule_id: rule.rule_id,
            module: rule.module,
            description: rule.description,
            legal_ref: rule.legal_ref,
            actions_taken: actionsTaken,
            status,
            rejection_reason
          });

          firedRules.add(rule.rule_id);
          changed = true;
          break;
        }
      }
    }
    return { memory, logs };
  }
}
