import {
  ContentInput,
  createDetectorName,
  DetectorConfig,
  DetectorName,
  ModerationFlag,
} from '../../types';

export abstract class BaseDetector {
  protected readonly name: DetectorName;
  protected readonly config: DetectorConfig;

  constructor(name: string, config: DetectorConfig) {
    this.name = createDetectorName(name);
    this.config = config;
  }

  async detect(content: ContentInput): Promise<ModerationFlag[]> {
    if (!this.config.enabled) {
      return [];
    }

    const flags = await this.analyzeContent(content);
    return flags.map((flag) => ({
      ...flag,
      detector: this.name,
    }));
  }

  protected abstract analyzeContent(
    content: ContentInput,
  ):
    | Omit<ModerationFlag, 'detector'>[]
    | Promise<Omit<ModerationFlag, 'detector'>[]>;

  protected createFlag(
    category: string,
    confidence: number,
    details: string,
  ): Omit<ModerationFlag, 'detector'> {
    return {
      category,
      confidence,
      details,
      severity: this.calculateSeverity(confidence),
    };
  }

  private calculateSeverity(confidence: number): ModerationFlag['severity'] {
    if (confidence >= this.config.thresholds.critical) return 'critical';
    if (confidence >= this.config.thresholds.high) return 'high';
    if (confidence >= this.config.thresholds.medium) return 'medium';
    return 'low';
  }
}
