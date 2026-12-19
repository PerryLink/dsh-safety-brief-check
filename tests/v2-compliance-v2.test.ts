import { describe, it, expect } from 'vitest';
import {
  evaluateSafetyBrief,
  checkRuleFreshness,
  SAFETY_BRIEF_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-safety-brief-check v2 compliance module', () => {
  it('passes complete safety briefing with full worker sign-offs', () => {
    const res = evaluateSafetyBrief(
      {
        briefingDate: '2026-12-19',
        hazardsIdentifiedCount: 5,
        hasEmergencyMeasures: true,
        instructorSigned: true,
        attendeeCount: 12,
        signedAttendeeCount: 12,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags missing hazards and incomplete worker signatures', () => {
    const res = evaluateSafetyBrief(
      {
        briefingDate: '2026-12-19',
        hazardsIdentifiedCount: 0,
        hasEmergencyMeasures: false,
        instructorSigned: true,
        attendeeCount: 10,
        signedAttendeeCount: 8,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(2);
  });

  it('flags stale high-volatility safety rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(SAFETY_BRIEF_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
