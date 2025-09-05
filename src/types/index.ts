export type Brand<K, T> = K & { __brand: T };

export type ContentId = Brand<string, 'ContentId'>;
export type DetectorName = Brand<string, 'DetectorName'>;
export type RiskScore = Brand<number, 'RiskScore'>;

// Helper functions to create branded types safely
export function createContentId(id: string): ContentId {
  return id as ContentId;
}

export function createDetectorName(name: string): DetectorName {
  return name as DetectorName;
}

export function createRiskScore(score: number): RiskScore {
  return Math.min(Math.max(score, 0), 1) as RiskScore;
}

export interface ContentInput {
  id: ContentId;
  text: string;
}

export interface ModerationFlag {
  category: string;
  confidence: number;
  details: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detector: DetectorName;
}

export interface ModerationResult {
  contentId: ContentId;
  riskScore: RiskScore;
  flags: ModerationFlag[];
  recommendation: 'approve' | 'review' | 'reject';
  processingTimeMs: number;
}

export interface DetectorConfig {
  enabled: boolean;
  weight: number;
  thresholds: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
}

export interface ModerationConfig {
  detectors: Record<DetectorName, DetectorConfig>;
  globalThresholds: {
    approve: number;
    review: number;
  };
}
