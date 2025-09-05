import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { ContentModerationModule } from './content-moderation-nestjs';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [ContentModerationModule],
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('analyzeContent', () => {
    it('should return the moderated content', async () => {
      const content = { text: 'Some user-generated content' };
      const result = await appController.analyzeContent(content);

      expect(result).toBeDefined();
      expect(result.contentId).toBeDefined();
      expect(result.riskScore).toBeDefined();
      expect(result.flags).toBeDefined();
      expect(result.recommendation).toBeDefined();
      expect(result.processingTimeMs).toBeDefined();
    });

    describe('PII Detection', () => {
      it('should detect email and phone number PII', async () => {
        const content = {
          text: 'Contact me at john.doe@email.com or call 555-123-4567',
        };
        const result = await appController.analyzeContent(content);

        expect(result.flags).toHaveLength(2);

        const emailFlag = result.flags.find(
          (flag) => flag.category === 'pii_email',
        );
        expect(emailFlag).toBeDefined();
        expect(emailFlag?.confidence).toBe(0.7);
        expect(emailFlag?.severity).toBe('high');
        expect(emailFlag?.details).toContain('EMAIL: 1 instance(s)');
        expect(emailFlag?.detector).toBe('pii');

        const phoneFlag = result.flags.find(
          (flag) => flag.category === 'pii_phone',
        );
        expect(phoneFlag).toBeDefined();
        expect(phoneFlag?.confidence).toBe(0.8);
        expect(phoneFlag?.severity).toBe('high');
        expect(phoneFlag?.details).toContain('PHONE: 1 instance(s)');
        expect(phoneFlag?.detector).toBe('pii');

        expect(result.riskScore).toBeGreaterThan(0.5);
        expect(['review', 'reject']).toContain(result.recommendation);
      });
    });

    describe('Spam Detection', () => {
      it('should detect promotional content and aggressive patterns', async () => {
        const content = {
          text: 'BUY NOW!!! LIMITED TIME!!! CLICK HERE!!! https://scam.com https://fake.com',
        };
        const result = await appController.analyzeContent(content);

        expect(result.flags.length).toBeGreaterThan(0);

        // Should definitely detect promotional content
        const promoFlag = result.flags.find(
          (flag) => flag.category === 'spam_promotional',
        );
        expect(promoFlag).toBeDefined();
        expect(promoFlag?.details).toContain('Promotional content');
        expect(promoFlag?.details).toContain(
          'buy now, limited time, click here',
        );

        // May also detect toxicity due to aggressive punctuation
        const toxicityFlag = result.flags.find(
          (flag) => flag.category === 'toxicity',
        );
        if (toxicityFlag) {
          expect(toxicityFlag.details).toContain('aggressive punctuation');
        }

        expect(result.riskScore).toBeGreaterThan(0.2);
        expect(['review', 'reject']).toContain(result.recommendation);
      });

      it('should detect excessive URLs when threshold is exceeded', async () => {
        const content = {
          text: 'Check out https://site1.com and https://site2.com and https://site3.com for deals!',
        };
        const result = await appController.analyzeContent(content);

        const linkFlag = result.flags.find(
          (flag) => flag.category === 'spam_links',
        );
        expect(linkFlag).toBeDefined();
        expect(linkFlag?.details).toContain('Excessive URLs: 3 links');
        expect(result.riskScore).toBeGreaterThan(0.3);
      });
    });

    describe('Profanity Detection', () => {
      it('should detect masked profanity and hate speech indicators', async () => {
        const content = {
          text: 'This f***ing sucks! I hate this stupid platform!',
        };
        const result = await appController.analyzeContent(content);

        expect(result.flags.length).toBeGreaterThan(0);

        const profanityFlag = result.flags.find(
          (flag) => flag.category === 'profanity',
        );
        expect(profanityFlag).toBeDefined();
        expect(profanityFlag?.confidence).toBeGreaterThan(0.5);
        expect(profanityFlag?.details).toContain('Detected profanity');
        expect(profanityFlag?.detector).toBe('profanity');

        // May also trigger toxicity detection due to "hate" and "stupid"
        const toxicityFlag = result.flags.find(
          (flag) => flag.category === 'toxicity',
        );
        if (toxicityFlag) {
          expect(toxicityFlag.detector).toBe('toxicity');
          expect(toxicityFlag.details).toContain('Toxic content');
        }

        expect(result.riskScore).toBeGreaterThan(0.5);
        expect(['review', 'reject']).toContain(result.recommendation);
      });
    });

    describe('Clean Content', () => {
      it('should approve completely normal and friendly content', async () => {
        const content = {
          text: 'This is a completely normal and friendly message!',
        };
        const result = await appController.analyzeContent(content);

        expect(result.flags).toHaveLength(0);
        expect(result.riskScore).toBe(0);
        expect(result.recommendation).toBe('approve');
        expect(result.processingTimeMs).toBeGreaterThanOrEqual(0);
      });
    });

    describe('Edge Cases', () => {
      it('should handle mixed violation types with proper risk calculation', async () => {
        const content = {
          text: 'This damn site sucks! Email me at bad@spam.com for FREE MONEY!!!',
        };
        const result = await appController.analyzeContent(content);

        expect(result.flags.length).toBeGreaterThanOrEqual(2);

        // Should detect profanity, PII, and spam
        const flagCategories = result.flags.map((flag) => flag.category);
        expect(flagCategories).toContain('profanity');
        expect(flagCategories).toContain('pii_email');
        expect(flagCategories).toContain('spam_promotional');

        // Risk score should be high due to multiple violation types
        expect(result.riskScore).toBeGreaterThan(0.6);
        expect(result.recommendation).toBe('reject');
      });

      it('should handle minimal text input', async () => {
        const content = { text: 'ok' };
        const result = await appController.analyzeContent(content);

        expect(result.flags).toHaveLength(0);
        expect(result.riskScore).toBe(0);
        expect(result.recommendation).toBe('approve');
      });
    });
  });
});
