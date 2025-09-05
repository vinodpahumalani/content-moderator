import { ContentInput, ModerationFlag } from '../../types';
import { BaseDetector } from './base-detector';

export class SpamDetector extends BaseDetector {
  private readonly urlPattern = /(https?:\/\/[^\s]+)/gi;

  protected analyzeContent(
    content: ContentInput,
  ): Omit<ModerationFlag, 'detector'>[] {
    const flags: Omit<ModerationFlag, 'detector'>[] = [];
    const text = content.text;

    const capsRatio = this.calculateCapsRatio(text);
    if (capsRatio > 0.7 && text.length > 10) {
      flags.push(
        this.createFlag(
          'spam_caps',
          Math.min(capsRatio, 0.9),
          `Excessive capitalization: ${Math.round(capsRatio * 100)}%`,
        ),
      );
    }

    const repeatedChars = text.match(/(.)\1{4,}/g);
    if (repeatedChars && repeatedChars.length > 0) {
      flags.push(
        this.createFlag(
          'spam_repetition',
          0.6,
          `Repeated characters: ${repeatedChars.length} instances`,
        ),
      );
    }

    const urls = text.match(this.urlPattern) || [];
    if (urls.length > 2) {
      flags.push(
        this.createFlag(
          'spam_links',
          Math.min(0.4 + urls.length * 0.2, 0.9),
          `Excessive URLs: ${urls.length} links`,
        ),
      );
    }

    const promoKeywords = [
      'buy now',
      'limited time',
      'click here',
      'free money',
      'make money fast',
      'weight loss',
      'casino',
    ];

    const promoMatches = promoKeywords.filter((keyword) =>
      text.toLowerCase().includes(keyword),
    );

    if (promoMatches.length > 0) {
      flags.push(
        this.createFlag(
          'spam_promotional',
          Math.min(0.3 + promoMatches.length * 0.2, 0.8),
          `Promotional content: ${promoMatches.join(', ')}`,
        ),
      );
    }

    return flags;
  }

  private calculateCapsRatio(text: string): number {
    const letters = text.replace(/[^a-zA-Z]/g, '');
    if (letters.length === 0) return 0;

    const caps = text.replace(/[^A-Z]/g, '');
    return caps.length / letters.length;
  }
}
