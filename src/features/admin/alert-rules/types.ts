/**
 * Alert Rules Admin types
 * BE available at /api/v1/admin/alert-rules
 * Matches AlertRuleResponse, CreateAlertRuleRequest, UpdateAlertRuleRequest on backend.
 */

export type AlertRuleSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type AlertRuleOperator = 'GT' | 'GTE' | 'LT' | 'LTE' | 'EQ' | 'NEQ';

export interface AlertRule {
  id: number;
  ruleCode: string;
  name: string;
  alertType: string;
  severity: AlertRuleSeverity;
  conditionField: string;
  operator: AlertRuleOperator;
  thresholdValue: number;
  isActive: boolean;
  createdAt: string;
}

export interface AlertRuleListParams {
  activeOnly?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export interface CreateAlertRuleRequest {
  /** Uppercase alphanumeric + underscore, e.g. TEMP_HIGH_ALERT */
  ruleCode: string;
  name: string;
  alertType: string;
  severity: AlertRuleSeverity;
  conditionField: string;
  operator: AlertRuleOperator;
  thresholdValue: number;
  isActive?: boolean;
}

export interface UpdateAlertRuleRequest {
  name?: string;
  alertType?: string;
  severity?: AlertRuleSeverity;
  conditionField?: string;
  operator?: AlertRuleOperator;
  thresholdValue?: number;
  isActive?: boolean;
}
