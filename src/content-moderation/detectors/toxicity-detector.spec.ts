import { ToxicityDetector } from './toxicity-detector';
import { ContentInput, createContentId, DetectorConfig } from '../../types';

describe('ToxicityDetector', () => {
  let detector: ToxicityDetector;
  let mockConfig: DetectorConfig;

  beforeEach(() => {
    mockConfig = {
      enabled: true,
      weight: 1.0,
      thresholds: {
        low: 0.2,
        medium: 0.4,
        high: 0.7,
        critical: 0.9,
      },
    };
    detector = new ToxicityDetector('toxicity', mockConfig);
  });

  describe('Toxic Pattern Detection', () => {
    it('should detect hatred and violence', async () => {
      const content: ContentInput = {
        id: createContentId('test-hate'),
        text: 'I hate this and wish they would die',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.details).toContain('Toxic content:');
      expect(toxicFlag?.details).toContain('toxic phrase(s)');
      expect(toxicFlag?.confidence).toBeGreaterThan(0.2);
    });

    it('should detect threats and violence', async () => {
      const content: ContentInput = {
        id: createContentId('test-threats'),
        text: 'I will kill you',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.details).toContain('toxic phrase(s)');
      expect(toxicFlag?.confidence).toBeGreaterThan(0.2);
    });

    it('should detect self-harm indicators', async () => {
      const content: ContentInput = {
        id: createContentId('test-self-harm'),
        text: 'kill yourself',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.details).toContain('toxic phrase(s)');
      expect(toxicFlag?.confidence).toBeGreaterThan(0.2);
    });
  });

  describe('Positive Indicators', () => {
    it('should reduce toxicity score for positive words', async () => {
      const content: ContentInput = {
        id: createContentId('test-positive'),
        text: 'I hate that I love you so much, thanks for being great!',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      // Should still detect "hate" but confidence should be reduced by positive words
      if (toxicFlag) {
        expect(toxicFlag.confidence).toBeLessThan(0.6);
      }
    });

    it('should not flag purely positive content', async () => {
      const content: ContentInput = {
        id: createContentId('test-pure-positive'),
        text: 'I love this! Thanks for sharing, it makes me happy!',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeUndefined();
    });
  });

  describe('Punctuation Analysis', () => {
    it('should increase confidence for excessive punctuation', async () => {
      const content: ContentInput = {
        id: createContentId('test-punctuation'),
        text: 'I hate you!!!!! This is terrible!!!!',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.confidence).toBeGreaterThan(0.4);
    });

    it('should not overly penalize normal punctuation', async () => {
      const content: ContentInput = {
        id: createContentId('test-normal-punct'),
        text: 'I hate spam emails. They are annoying!',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      if (toxicFlag) {
        expect(toxicFlag.confidence).toBeLessThan(0.9);
      }
    });
  });

  describe('Score Calculation', () => {
    it('should calculate higher scores for multiple toxic patterns', async () => {
      const content: ContentInput = {
        id: createContentId('test-multiple-toxic'),
        text: 'I hate you and want to kill everyone stupid',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.confidence).toBeGreaterThan(0.6);
      expect(toxicFlag?.details).toContain('toxic phrase(s)');
    });

    it('should properly balance positive and negative words', async () => {
      const content: ContentInput = {
        id: createContentId('test-balanced'),
        text: 'I hate broccoli but love pizza, thanks for asking!',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      // Should detect "hate" but be reduced by "love" and "thanks"
      if (toxicFlag) {
        expect(toxicFlag.confidence).toBeLessThan(0.7);
      }
    });
  });

  describe('Context-Aware Detection', () => {
    it('should handle toxic words in non-toxic contexts', async () => {
      const content: ContentInput = {
        id: createContentId('test-context'),
        text: 'I hate the weather today, but I love spending time with friends',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      if (toxicFlag) {
        expect(toxicFlag.confidence).toBeLessThan(0.8);
      }
    });

    it('should properly weight severe toxic patterns', async () => {
      const content: ContentInput = {
        id: createContentId('test-severe'),
        text: 'kill yourself you are worthless',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      expect(toxicFlag).toBeDefined();
      expect(toxicFlag?.confidence).toBeGreaterThan(0.3);
    });
  });

  describe('Edge Cases', () => {
    it('should return empty array for clean text', async () => {
      const content: ContentInput = {
        id: createContentId('test-clean'),
        text: 'This is a wonderful day. I enjoy spending time with family.',
      };

      const flags = await detector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should be disabled when config.enabled is false', async () => {
      const disabledDetector = new ToxicityDetector('toxicity', {
        ...mockConfig,
        enabled: false,
      });

      const content: ContentInput = {
        id: createContentId('test-disabled'),
        text: 'I hate you and want to kill everyone',
      };

      const flags = await disabledDetector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should handle empty text', async () => {
      const content: ContentInput = {
        id: createContentId('test-empty'),
        text: '',
      };

      const flags = await detector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should handle text with only punctuation', async () => {
      const content: ContentInput = {
        id: createContentId('test-punctuation-only'),
        text: '!!!???...',
      };

      const flags = await detector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should handle borderline toxic content', async () => {
      const content: ContentInput = {
        id: createContentId('test-borderline'),
        text: 'This is stupid but whatever',
      };

      const flags = await detector.detect(content);
      const toxicFlag = flags.find((flag) => flag.category === 'toxicity');

      if (toxicFlag) {
        expect(toxicFlag.confidence).toBeLessThan(0.5);
      }
    });
  });
});
