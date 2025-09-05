import { BaseDetector } from '../detectors/base-detector';
import { RiskCalculator } from './risk-calculator';
import {
  ContentInput,
  createDetectorName,
  DetectorConfig,
  ModerationConfig,
  ModerationResult,
} from '../../types';

export class ModerationEngine {
  private readonly detectors: BaseDetector[] = [];
  private readonly riskCalculator: RiskCalculator;

  constructor(private readonly config: ModerationConfig) {
    this.riskCalculator = new RiskCalculator(config);
  }

  registerDetector(detector: BaseDetector): void {
    this.detectors.push(detector);
  }

  async moderateContent(content: ContentInput): Promise<ModerationResult> {
    const startTime = Date.now();

    const flagPromises = this.detectors.map((detector) =>
      detector.detect(content),
    );
    const flagArrays = await Promise.all(flagPromises);

    const allFlags = flagArrays.flat();
    const riskScore = this.riskCalculator.calculateRiskScore(allFlags);
    const recommendation =
      this.riskCalculator.calculateRecommendation(riskScore);

    const processingTimeMs = Date.now() - startTime;

    return {
      contentId: content.id,
      riskScore,
      flags: allFlags,
      recommendation,
      processingTimeMs,
    };
  }

  static createDefaultConfig(): ModerationConfig {
    const defaultDetectorConfig: DetectorConfig = {
      enabled: true,
      weight: 1.0,
      thresholds: {
        low: 0.2,
        medium: 0.4,
        high: 0.7,
        critical: 0.9,
      },
    };

    return {
      detectors: {
        [createDetectorName('profanity')]: {
          ...defaultDetectorConfig,
          weight: 0.8,
        },
        [createDetectorName('spam')]: { ...defaultDetectorConfig, weight: 0.6 },
        [createDetectorName('toxicity')]: {
          ...defaultDetectorConfig,
          weight: 1.2,
        },
        [createDetectorName('pii')]: { ...defaultDetectorConfig, weight: 1.5 },
      },
      globalThresholds: {
        approve: 0.2, // Lowered from 0.3 to be more strict
        review: 0.6, // Lowered from 0.7 to be more strict
      },
    };
  }
}
