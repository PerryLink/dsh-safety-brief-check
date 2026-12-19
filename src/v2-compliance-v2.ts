export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SafetyBriefPayload {
  briefingDate?: string;
  hazardsIdentifiedCount?: number;
  hasEmergencyMeasures?: boolean;
  instructorSigned?: boolean;
  attendeeCount?: number;
  signedAttendeeCount?: number;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-safety-brief-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SAFETY_BRIEF_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SBC-001',
    title: '安全技术交底危险源辨识与应急措施校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'SBC-002',
    title: '交底人与全体作业人员双签字闭环校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSafetyBrief(
  payload: SafetyBriefPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if ((payload.hazardsIdentifiedCount ?? 0) <= 0 || !payload.hasEmergencyMeasures) {
    findings.push({
      ruleId: 'SBC-001',
      title: '安全技术交底危险源辨识与应急措施校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'hazardsIdentifiedCount',
      message: '安全交底缺少针对性危险源辨识条目或现场应急处置措施。',
    });
  }

  const attendees = payload.attendeeCount ?? 0;
  const signed = payload.signedAttendeeCount ?? 0;
  if (!payload.instructorSigned || attendees <= 0 || signed < attendees) {
    findings.push({
      ruleId: 'SBC-002',
      title: '交底人与全体作业人员双签字闭环校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'signedAttendeeCount',
      message: `签字闭环不完整（交底人签字=${String(Boolean(payload.instructorSigned))}，实签 ${signed}/${attendees} 人）。`,
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-safety-brief-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SAFETY_BRIEF_RULES, now),
    findings,
    disclaimer: '本结果仅为安全技术交底记录形式预检参考，不能替代现场安全监督与班前确认。',
  };
}
