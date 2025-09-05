import { ContentInput, ModerationFlag } from '../../types';
import { BaseDetector } from './base-detector';

export class ProfanityDetector extends BaseDetector {
  private readonly profanityPatterns = [
    // Masked profanity (with asterisks)
    /\bf\*+k|f\*+ing|sh\*+t|d\*+n|h\*+l|b\*+ch/gi,
    // Common profanity
    /\b(damn|hell|crap|bastard|fuck|fucking|shit|bitch)\b/gi,
    // Letter substitutions
    /\b(f+u+c+k|s+h+i+t|d+a+m+n|b+i+t+c+h)\b/gi,
    // Number/symbol substitutions
    /\b(f\d*ck|sh\d*t|d\$mn|b1tch)\b/gi,
  ];

  private readonly severePatterns = [
    /\b(n\*+r|f\*+t|r\*+d)\b/gi,
    /\b(nigger|faggot|retard)\b/gi,
  ];

  protected analyzeContent(
    content: ContentInput,
  ): Omit<ModerationFlag, 'detector'>[] {
    const flags: Omit<ModerationFlag, 'detector'>[] = [];
    const text = content.text.toLowerCase();

    for (const pattern of this.severePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        flags.push(
          this.createFlag(
            'hate_speech',
            0.95,
            `Detected severe language: ${matches.length} instance(s)`,
          ),
        );
      }
    }

    let profanityCount = 0;
    for (const pattern of this.profanityPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        profanityCount += matches.length;
      }
    }

    if (profanityCount > 0) {
      const confidence = Math.min(0.5 + profanityCount * 0.2, 0.9);
      flags.push(
        this.createFlag(
          'profanity',
          confidence,
          `Detected profanity: ${profanityCount} instance(s)`,
        ),
      );
    }

    return flags;
  }
}
