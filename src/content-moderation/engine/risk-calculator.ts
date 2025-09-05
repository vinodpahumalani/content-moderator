import { ModerationConfig, ModerationFlag, RiskScore } from '../../types';

export class RiskCalculator {
  constructor(private readonly config: ModerationConfig) {}

  calculateRiskScore(flags: ModerationFlag[]): RiskScore {
    if (flags.length === 0) {
      return 0 as RiskScore;
    }

    let weightedScore = 0;
    let totalWeight = 0;

    for (const flag of flags) {
      const detectorName = flag.detector;
      const detectorConfig = this.config.detectors[detectorName];

      if (detectorConfig?.enabled) {
        const weight = detectorConfig.weight;
        const confidence = Number.isNaN(flag.confidence) ? 0 : flag.confidence;
        weightedScore += confidence * weight;
        totalWeight += weight;
      }
    }

    if (totalWeight === 0) {
      return 0 as RiskScore;
    }

    const severityMultiplier = this.calculateSeverityMultiplier(flags);
    const diversityBonus = this.calculateDiversityBonus(flags);
    const baseScore = weightedScore / totalWeight;
    const finalScore = Math.min(
      1,
      baseScore * severityMultiplier * diversityBonus,
    );

    return finalScore as RiskScore;
  }

  calculateRecommendation(
    riskScore: RiskScore,
  ): 'approve' | 'review' | 'reject' {
    if (riskScore <= this.config.globalThresholds.approve) {
      return 'approve';
    }
    if (riskScore <= this.config.globalThresholds.review) {
      return 'review';
    }
    return 'reject';
  }

  private calculateSeverityMultiplier(flags: ModerationFlag[]): number {
    const criticalCount = flags.filter((f) => f.severity === 'critical').length;
    const highCount = flags.filter((f) => f.severity === 'high').length;
    const mediumCount = flags.filter((f) => f.severity === 'medium').length;

    // Handle critical severity
    if (criticalCount > 0) {
      return 1.5 + Math.min(criticalCount * 0.1, 0.3); // Max 1.8x for multiple critical
    }

    // Handle high severity
    if (highCount > 0) {
      if (highCount > 1) return 1.3;
      return 1.1;
    }

    // Handle medium severity with volume consideration
    if (mediumCount > 2) return 1.05; // Small boost for multiple medium issues

    return 1.0;
  }

  private calculateDiversityBonus(flags: ModerationFlag[]): number {
    // Simple diversity bonus: if multiple different categories are flagged,
    // it indicates more systematic issues
    const uniqueCategories = new Set(flags.map((f) => f.category));

    if (uniqueCategories.size >= 3) return 1.2; // 3+ different violation types
    if (uniqueCategories.size >= 2) return 1.1; // 2 different violation types
    return 1.0; // Single type of violation
  }
}
