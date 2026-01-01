
import { AIRiskSeverity, AIRiskStatus, MitigationStatus, Stakeholder } from './types';

export const SEVERITY_COLORS: Record<AIRiskSeverity, string> = {
    [AIRiskSeverity.Negligible]: 'bg-slate-100 text-slate-700',
    [AIRiskSeverity.Minor]: 'bg-blue-50 text-blue-700',
    [AIRiskSeverity.Moderate]: 'bg-yellow-50 text-yellow-700 border border-yellow-100',
    [AIRiskSeverity.Major]: 'bg-orange-50 text-orange-700 border border-orange-100',
    [AIRiskSeverity.Catastrophic]: 'bg-red-50 text-red-700 border border-red-100',
};

export const STATUS_COLORS: Record<AIRiskStatus, string> = {
    [AIRiskStatus.Open]: 'bg-red-100 text-red-800',
    [AIRiskStatus.InProgress]: 'bg-blue-100 text-blue-800',
    [AIRiskStatus.Mitigated]: 'bg-indigo-100 text-indigo-800',
    [AIRiskStatus.Closed]: 'bg-green-100 text-green-800',
    [AIRiskStatus.Accepted]: 'bg-slate-100 text-slate-800',
    [AIRiskStatus.UnderReview]: 'bg-purple-100 text-purple-800',
};

export const MITIGATION_STATUS_COLORS: Record<MitigationStatus, string> = {
    [MitigationStatus.Planned]: 'bg-slate-100 text-slate-700',
    [MitigationStatus.InProgress]: 'bg-blue-100 text-blue-700',
    [MitigationStatus.Completed]: 'bg-emerald-100 text-emerald-700',
    [MitigationStatus.Verified]: 'bg-indigo-100 text-indigo-700',
    [MitigationStatus.Failed]: 'bg-red-100 text-red-700',
    [MitigationStatus.OnHold]: 'bg-yellow-100 text-yellow-700',
};

export const DUMMY_STAKEHOLDERS: Stakeholder[] = [
    { id: 'stk-001', name: 'Dr. Sarah Chen', email: 's.chen@sentinel.ai', role: 'Chief AI Ethicist', department: 'Compliance' },
    { id: 'stk-002', name: 'Marcus Thorne', email: 'm.thorne@sentinel.ai', role: 'Head of Engineering', department: 'Core AI' },
    { id: 'stk-003', name: 'Elena Rodriguez', email: 'e.rod@sentinel.ai', role: 'Lead Legal Counsel', department: 'Legal' },
    { id: 'stk-004', name: 'James Wilson', email: 'j.wilson@sentinel.ai', role: 'Data Privacy Officer', department: 'Security' },
];
