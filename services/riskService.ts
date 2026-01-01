
import { AIRisk, AIRiskCategory, AIRiskSeverity, AIRiskLikelihood, AIRiskImpact, AIRiskStatus, RiskMetrics, EntityId, Mitigation, MitigationStatus, MitigationControlType } from '../types';
import { generateId, calculateRiskScore } from '../utils';

let risks: AIRisk[] = [
    {
        id: 'r-001',
        title: 'Algorithmic Bias in Credit Assessment',
        description: 'The automated credit scoring model shows disparate impact against younger demographics and certain zip codes.',
        category: AIRiskCategory.Bias,
        severity: AIRiskSeverity.Major,
        likelihood: AIRiskLikelihood.Likely,
        impact: AIRiskImpact.High,
        riskScore: calculateRiskScore(AIRiskSeverity.Major, AIRiskLikelihood.Likely, AIRiskImpact.High),
        status: AIRiskStatus.InProgress,
        identifiedBy: 'Audit System',
        identifiedDate: '2024-01-15',
        lastReviewDate: '2024-03-20',
        ownerStakeholderId: 'stk-001',
        affectedModels: ['CreditFlow-V2'],
        potentialHarm: 'Financial exclusion and regulatory fines.',
        mitigations: [],
        associatedAssets: ['Customer DB'],
        regulatoryCompliance: ['Equal Credit Opportunity Act'],
        tags: ['finance', 'bias'],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-03-20T15:30:00Z'
    },
    {
        id: 'r-002',
        title: 'PII Leakage in Chatbot Training Data',
        description: 'Potential for sensitive user data to be included in fine-tuning sets for customer support LLMs.',
        category: AIRiskCategory.Privacy,
        severity: AIRiskSeverity.Catastrophic,
        likelihood: AIRiskLikelihood.Unlikely,
        impact: AIRiskImpact.Critical,
        riskScore: calculateRiskScore(AIRiskSeverity.Catastrophic, AIRiskLikelihood.Unlikely, AIRiskImpact.Critical),
        status: AIRiskStatus.UnderReview,
        identifiedBy: 'Dr. Sarah Chen',
        identifiedDate: '2024-02-10',
        lastReviewDate: '2024-02-10',
        ownerStakeholderId: 'stk-004',
        affectedModels: ['Support-GPT-4'],
        potentialHarm: 'Massive data breach, loss of trust, GDPR non-compliance.',
        mitigations: [],
        associatedAssets: ['Chat Logs'],
        regulatoryCompliance: ['GDPR'],
        tags: ['security', 'privacy'],
        createdAt: '2024-02-10T11:00:00Z',
        updatedAt: '2024-02-10T11:00:00Z'
    }
];

export const fetchRisks = async (): Promise<AIRisk[]> => {
    return new Promise(res => setTimeout(() => res([...risks]), 500));
};

export const saveRisk = async (risk: Omit<AIRisk, 'id' | 'riskScore' | 'createdAt' | 'updatedAt' | 'mitigations'>): Promise<AIRisk> => {
    const newRisk: AIRisk = {
        ...risk,
        id: generateId(),
        riskScore: calculateRiskScore(risk.severity, risk.likelihood, risk.impact),
        mitigations: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    risks.push(newRisk);
    return newRisk;
};

export const updateRisk = async (risk: AIRisk): Promise<AIRisk> => {
    const idx = risks.findIndex(r => r.id === risk.id);
    if (idx === -1) throw new Error('Risk not found');
    risks[idx] = { ...risk, riskScore: calculateRiskScore(risk.severity, risk.likelihood, risk.impact), updatedAt: new Date().toISOString() };
    return risks[idx];
};

export const deleteRisk = async (id: EntityId): Promise<void> => {
    risks = risks.filter(r => r.id !== id);
};

export const getMetrics = async (): Promise<RiskMetrics> => {
    const total = risks.length;
    const byCategory: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};
    let totalScore = 0;

    risks.forEach(r => {
        byCategory[r.category] = (byCategory[r.category] || 0) + 1;
        bySeverity[r.severity] = (bySeverity[r.severity] || 0) + 1;
        totalScore += r.riskScore;
    });

    return {
        totalRisks: total,
        openRisks: risks.filter(r => r.status === AIRiskStatus.Open).length,
        mitigatedRisks: risks.filter(r => r.status === AIRiskStatus.Mitigated).length,
        closedRisks: risks.filter(r => r.status === AIRiskStatus.Closed).length,
        risksByCategory: byCategory,
        risksBySeverity: bySeverity,
        averageRiskScore: total > 0 ? totalScore / total : 0
    };
};
