import { SpamDetector } from './spam-detector';
import { ContentInput, createContentId, DetectorConfig } from '../../types';

describe('SpamDetector', () => {
  let detector: SpamDetector;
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
    detector = new SpamDetector('spam', mockConfig);
  });

  describe('Excessive Capitalization Detection', () => {
    it('should detect excessive caps in long text', async () => {
      const content: ContentInput = {
        id: createContentId('test-caps'),
        text: 'THIS IS ALL CAPS TEXT AND VERY ANNOYING',
      };

      const flags = await detector.detect(content);
      const capsFlag = flags.find((flag) => flag.category === 'spam_caps');

      expect(capsFlag).toBeDefined();
      expect(capsFlag?.details).toContain('Excessive capitalization: 100%');
      expect(capsFlag?.confidence).toBeLessThanOrEqual(0.9);
    });

    it('should not flag short caps text', async () => {
      const content: ContentInput = {
        id: createContentId('test-short-caps'),
        text: 'OK SURE',
      };

      const flags = await detector.detect(content);
      const capsFlag = flags.find((flag) => flag.category === 'spam_caps');

      expect(capsFlag).toBeUndefined();
    });

    it('should not flag normal capitalization', async () => {
      const content: ContentInput = {
        id: createContentId('test-normal'),
        text: 'This is normal text with proper capitalization.',
      };

      const flags = await detector.detect(content);
      const capsFlag = flags.find((flag) => flag.category === 'spam_caps');

      expect(capsFlag).toBeUndefined();
    });
  });

  describe('Repeated Characters Detection', () => {
    it('should detect excessive character repetition', async () => {
      const content: ContentInput = {
        id: createContentId('test-repetition'),
        text: 'Nooooooo waaaaaay this is sooooo annoying!!!!!',
      };

      const flags = await detector.detect(content);
      const repetitionFlag = flags.find(
        (flag) => flag.category === 'spam_repetition',
      );

      expect(repetitionFlag).toBeDefined();
      expect(repetitionFlag?.confidence).toBe(0.6);
      expect(repetitionFlag?.details).toContain('Repeated characters:');
    });

    it('should not flag normal text', async () => {
      const content: ContentInput = {
        id: createContentId('test-normal-text'),
        text: 'This is normal text without excessive repetition.',
      };

      const flags = await detector.detect(content);
      const repetitionFlag = flags.find(
        (flag) => flag.category === 'spam_repetition',
      );

      expect(repetitionFlag).toBeUndefined();
    });
  });

  describe('URL Detection', () => {
    it('should detect excessive URLs', async () => {
      const content: ContentInput = {
        id: createContentId('test-urls'),
        text: 'Check https://site1.com and https://site2.com and https://site3.com',
      };

      const flags = await detector.detect(content);
      const linkFlag = flags.find((flag) => flag.category === 'spam_links');

      expect(linkFlag).toBeDefined();
      expect(linkFlag?.details).toBe('Excessive URLs: 3 links');
      expect(linkFlag?.confidence).toBeGreaterThan(0.4);
    });

    it('should not flag single or few URLs', async () => {
      const content: ContentInput = {
        id: createContentId('test-few-urls'),
        text: 'Visit our website at https://example.com',
      };

      const flags = await detector.detect(content);
      const linkFlag = flags.find((flag) => flag.category === 'spam_links');

      expect(linkFlag).toBeUndefined();
    });
  });

  describe('Promotional Content Detection', () => {
    it('should detect promotional keywords', async () => {
      const content: ContentInput = {
        id: createContentId('test-promo'),
        text: 'BUY NOW for limited time offer! Click here for free money!',
      };

      const flags = await detector.detect(content);
      const promoFlag = flags.find(
        (flag) => flag.category === 'spam_promotional',
      );

      expect(promoFlag).toBeDefined();
      expect(promoFlag?.details).toContain('Promotional content:');
      expect(promoFlag?.details).toContain('buy now');
      expect(promoFlag?.details).toContain('limited time');
      expect(promoFlag?.details).toContain('click here');
      expect(promoFlag?.details).toContain('free money');
    });

    it('should handle multiple promotional keywords', async () => {
      const content: ContentInput = {
        id: createContentId('test-multi-promo'),
        text: 'Weight loss casino make money fast!',
      };

      const flags = await detector.detect(content);
      const promoFlag = flags.find(
        (flag) => flag.category === 'spam_promotional',
      );

      expect(promoFlag).toBeDefined();
      expect(promoFlag?.details).toContain('weight loss');
      expect(promoFlag?.details).toContain('casino');
      expect(promoFlag?.details).toContain('make money fast');
    });
  });

  describe('Mixed Spam Detection', () => {
    it('should detect multiple spam types', async () => {
      const content: ContentInput = {
        id: createContentId('test-mixed-spam'),
        text: 'BUY NOW!!!! https://scam1.com https://scam2.com https://scam3.com SOOOOO GOOOOOD!',
      };

      const flags = await detector.detect(content);

      expect(flags.length).toBeGreaterThan(1);

      const flagCategories = flags.map((f) => f.category);
      expect(flagCategories).toContain('spam_promotional');
      expect(flagCategories).toContain('spam_links');
      // May also contain spam_repetition and spam_caps
    });
  });

  describe('Edge Cases', () => {
    it('should return empty array for clean text', async () => {
      const content: ContentInput = {
        id: createContentId('test-clean'),
        text: 'This is a normal, clean message without any spam indicators.',
      };

      const flags = await detector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should be disabled when config.enabled is false', async () => {
      const disabledDetector = new SpamDetector('spam', {
        ...mockConfig,
        enabled: false,
      });

      const content: ContentInput = {
        id: createContentId('test-disabled'),
        text: 'BUY NOW!!! CLICK HERE!!! https://spam.com',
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

    it('should calculate caps ratio correctly', async () => {
      const content: ContentInput = {
        id: createContentId('test-caps-ratio'),
        text: 'MiXeD cAsE tExT wItH nUmBeRs 123',
      };

      const flags = await detector.detect(content);
      // This should not trigger caps detection due to mixed case
      const capsFlag = flags.find((flag) => flag.category === 'spam_caps');
      expect(capsFlag).toBeUndefined();
    });
  });
});
