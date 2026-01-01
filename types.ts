
export type EntityId = string;

export enum AIRiskCategory {
    Technical = 'Technical',
    Ethical = 'Ethical',
    Privacy = 'Privacy',
    Security = 'Security',
    Bias = 'Bias',
    LegalCompliance = 'Legal & Compliance',
    Operational = 'Operational',
    Reputational = 'Reputational',
    Financial = 'Financial',
    Environmental = 'Environmental',
    ModelDrift = 'Model Drift',
    Interpretability = 'Interpretability',
    Robustness = 'Robustness',
    Fairness = 'Fairness',
    Accountability = 'Accountability',
}

export enum AIRiskSeverity {
    Negligible = 'Negligible',
    Minor = 'Minor',
    Moderate = 'Moderate',
    Major = 'Major',
    Catastrophic = 'Catastrophic',
}

export enum AIRiskLikelihood {
    Rare = 'Rare',
    Unlikely = 'Unlikely',
    Possible = 'Possible',
    Likely = 'Likely',
    AlmostCertain = 'Almost Certain',
}

export enum AIRiskImpact {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
    Critical = 'Critical',
}

export enum AIRiskStatus {
    Open = 'Open',
    InProgress = 'In Progress',
    Mitigated = 'Mitigated',
    Closed = 'Closed',
    Accepted = 'Accepted',
    UnderReview = 'Under Review',
}

export enum MitigationControlType {
    Preventative = 'Preventative',
    Detective = 'Detective',
    Corrective = 'Corrective',
    Deterrent = 'Deterrent',
    Compensating = 'Compensating',
}

export enum MitigationStatus {
    Planned = 'Planned',
    InProgress = 'In Progress',
    Completed = 'Completed',
    Verified = 'Verified',
    Failed = 'Failed',
    OnHold = 'On Hold',
}

export interface Stakeholder {
    id: EntityId;
    name: string;
    email: string;
    role: string;
    department: string;
}

export interface Mitigation {
    id: EntityId;
    riskId: EntityId;
    title: string;
    description: string;
    responsibleStakeholderId: EntityId;
    dueDate: string;
    status: MitigationStatus;
    controlType: MitigationControlType;
    estimatedCost?: number;
    actualCost?: number;
    effectivenessScore?: number;
    createdAt: string;
    updatedAt: string;
}

export interface AIRisk {
    id: EntityId;
    title: string;
    description: string;
    category: AIRiskCategory;
    severity: AIRiskSeverity;
    likelihood: AIRiskLikelihood;
    impact: AIRiskImpact;
    riskScore: number;
    status: AIRiskStatus;
    identifiedBy: string;
    identifiedDate: string;
    lastReviewDate: string;
    nextReviewDate?: string;
    ownerStakeholderId: EntityId;
    affectedModels: string[];
    potentialHarm: string;
    mitigations: Mitigation[];
    associatedAssets: string[];
    regulatoryCompliance: string[];
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

export interface AuditLog {
    id: EntityId;
    riskId: EntityId;
    timestamp: string;
    actorId: string;
    action: string;
    details: any;
}

export interface RiskMetrics {
    totalRisks: number;
    openRisks: number;
    mitigatedRisks: number;
    closedRisks: number;
    risksByCategory: Record<string, number>;
    risksBySeverity: Record<string, number>;
    averageRiskScore: number;
}
