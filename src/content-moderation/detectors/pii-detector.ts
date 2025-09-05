import { ContentInput, ModerationFlag } from '../../types';
import { BaseDetector } from './base-detector';

export class PiiDetector extends BaseDetector {
  private readonly emailPattern =
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  private readonly phonePattern =
    /(\+\d{1,3}\s?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  private readonly ssnPattern = /\b\d{3}-?\d{2}-?\d{4}\b/g;
  private readonly creditCardPattern = /\b(?:\d{4}[-\s]?){3}\d{4}\b/g;

  protected analyzeContent(
    content: ContentInput,
  ): Omit<ModerationFlag, 'detector'>[] {
    const flags: Omit<ModerationFlag, 'detector'>[] = [];
    const text = content.text;

    const piiChecks = [
      { pattern: this.emailPattern, type: 'email', severity: 0.7 },
      { pattern: this.phonePattern, type: 'phone', severity: 0.8 },
      { pattern: this.ssnPattern, type: 'ssn', severity: 0.95 },
      { pattern: this.creditCardPattern, type: 'credit_card', severity: 0.9 },
    ];

    for (const check of piiChecks) {
      const matches = text.match(check.pattern);
      if (matches && matches.length > 0) {
        flags.push(
          this.createFlag(
            `pii_${check.type}`,
            check.severity,
            `${check.type.toUpperCase()}: ${matches.length} instance(s)`,
          ),
        );
      }
    }

    return flags;
  }
}
