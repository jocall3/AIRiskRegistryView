
import { AIRiskSeverity, AIRiskLikelihood, AIRiskImpact } from './types';

export const generateId = () => Math.random().toString(36).substring(2, 11);

export const calculateRiskScore = (
    severity: AIRiskSeverity,
    likelihood: AIRiskLikelihood,
    impact: AIRiskImpact
): number => {
    const sMap = { [AIRiskSeverity.Negligible]: 1, [AIRiskSeverity.Minor]: 2, [AIRiskSeverity.Moderate]: 3, [AIRiskSeverity.Major]: 4, [AIRiskSeverity.Catastrophic]: 5 };
    const lMap = { [AIRiskLikelihood.Rare]: 1, [AIRiskLikelihood.Unlikely]: 2, [AIRiskLikelihood.Possible]: 3, [AIRiskLikelihood.Likely]: 4, [AIRiskLikelihood.AlmostCertain]: 5 };
    const iMap = { [AIRiskImpact.Low]: 1, [AIRiskImpact.Medium]: 2, [AIRiskImpact.High]: 3, [AIRiskImpact.Critical]: 4 };

    return sMap[severity] * lMap[likelihood] * iMap[impact];
};

export const formatEnum = (val: string) => val.replace(/([A-Z])/g, ' $1').trim();
