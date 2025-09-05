import { ContentInput, ModerationFlag } from '../../types';
import { BaseDetector } from './base-detector';

export class ToxicityDetector extends BaseDetector {
  private readonly toxicPatterns = [
    // Hate speech and aggressive language
    /\b(hate|stupid|idiot|moron|dumb|loser|pathetic)\b/gi,
    // Death threats and violence
    /\b(kill yourself|kys|die|kill|destroy|beat up)\b/gi,
    // Dismissive and hostile language
    /\b(shut up|get lost|go away|nobody cares|screw you)\b/gi,
    // Combined aggressive phrases
    /\b(i hate|you suck|this sucks|so stupid)\b/gi,
  ];

  private readonly positiveIndicators = [
    /\b(love|great|awesome|amazing|wonderful|fantastic)\b/gi,
    /\b(thank you|thanks|appreciate|grateful)\b/gi,
  ];

  protected analyzeContent(
    content: ContentInput,
  ): Omit<ModerationFlag, 'detector'>[] {
    const flags: Omit<ModerationFlag, 'detector'>[] = [];
    const text = content.text.toLowerCase();

    let toxicityScore = 0;
    const matchDetails: string[] = [];

    for (const pattern of this.toxicPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        toxicityScore += matches.length * 0.4; // Increased from 0.3
        matchDetails.push(`${matches.length} toxic phrase(s)`);
      }
    }

    for (const pattern of this.positiveIndicators) {
      const matches = text.match(pattern);
      if (matches) {
        toxicityScore -= matches.length * 0.1;
      }
    }

    const excessivePunctuation = text.match(/[!?]{3,}/g);
    if (excessivePunctuation) {
      toxicityScore += excessivePunctuation.length * 0.2;
      matchDetails.push('aggressive punctuation');
    }

    toxicityScore = Math.max(0, Math.min(1, toxicityScore));

    if (toxicityScore > 0.2) {
      flags.push(
        this.createFlag(
          'toxicity',
          toxicityScore,
          `Toxic content: ${matchDetails.join(', ')}`,
        ),
      );
    }

    return flags;
  }
}
