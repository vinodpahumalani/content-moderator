import { PiiDetector } from './pii-detector';
import { ContentInput, createContentId, DetectorConfig } from '../../types';

describe('PiiDetector', () => {
  let detector: PiiDetector;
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
    detector = new PiiDetector('pii', mockConfig);
  });

  describe('Email Detection', () => {
    it('should detect valid email addresses', async () => {
      const content: ContentInput = {
        id: createContentId('test-1'),
        text: 'Contact me at john.doe@example.com for more info',
      };

      const flags = await detector.detect(content);
      const emailFlag = flags.find((flag) => flag.category === 'pii_email');

      expect(emailFlag).toBeDefined();
      expect(emailFlag?.confidence).toBe(0.7);
      expect(emailFlag?.severity).toBe('high');
      expect(emailFlag?.details).toBe('EMAIL: 1 instance(s)');
      expect(emailFlag?.detector).toBe('pii');
    });

    it('should detect multiple email addresses', async () => {
      const content: ContentInput = {
        id: createContentId('test-2'),
        text: 'Email john@test.com or mary@example.org',
      };

      const flags = await detector.detect(content);
      const emailFlag = flags.find((flag) => flag.category === 'pii_email');

      expect(emailFlag).toBeDefined();
      expect(emailFlag?.details).toBe('EMAIL: 2 instance(s)');
    });

    it('should handle email variations', async () => {
      const testEmails = [
        'user+tag@domain.co.uk',
        'first.last@sub.domain.com',
        'user123@domain-name.info',
      ];

      for (const email of testEmails) {
        const content: ContentInput = {
          id: createContentId(`test-email-${email}`),
          text: `My email is ${email}`,
        };

        const flags = await detector.detect(content);
        const emailFlag = flags.find((flag) => flag.category === 'pii_email');

        expect(emailFlag).toBeDefined();
        expect(emailFlag?.details).toContain('EMAIL: 1 instance(s)');
      }
    });
  });

  describe('Phone Number Detection', () => {
    it('should detect phone numbers with different formats', async () => {
      const phoneFormats = [
        '555-123-4567',
        '(555) 123-4567',
        '555.123.4567',
        '555 123 4567',
        '+1 555 123 4567',
      ];

      for (const phone of phoneFormats) {
        const content: ContentInput = {
          id: createContentId(`test-phone-${phone}`),
          text: `Call me at ${phone}`,
        };

        const flags = await detector.detect(content);
        const phoneFlag = flags.find((flag) => flag.category === 'pii_phone');

        expect(phoneFlag).toBeDefined();
        expect(phoneFlag?.confidence).toBe(0.8);
        expect(phoneFlag?.severity).toBe('high');
        expect(phoneFlag?.details).toBe('PHONE: 1 instance(s)');
      }
    });
  });

  describe('SSN Detection', () => {
    it('should detect social security numbers', async () => {
      const ssnFormats = ['123-45-6789', '123456789'];

      for (const ssn of ssnFormats) {
        const content: ContentInput = {
          id: createContentId(`test-ssn-${ssn}`),
          text: `SSN: ${ssn}`,
        };

        const flags = await detector.detect(content);
        const ssnFlag = flags.find((flag) => flag.category === 'pii_ssn');

        expect(ssnFlag).toBeDefined();
        expect(ssnFlag?.confidence).toBe(0.95);
        expect(ssnFlag?.severity).toBe('critical');
        expect(ssnFlag?.details).toBe('SSN: 1 instance(s)');
      }
    });
  });

  describe('Credit Card Detection', () => {
    it('should detect credit card numbers', async () => {
      const ccFormats = [
        '4532 1234 5678 9012',
        '4532-1234-5678-9012',
        '4532123456789012',
      ];

      for (const cc of ccFormats) {
        const content: ContentInput = {
          id: createContentId(`test-cc-${cc}`),
          text: `Card number: ${cc}`,
        };

        const flags = await detector.detect(content);
        const ccFlag = flags.find(
          (flag) => flag.category === 'pii_credit_card',
        );

        expect(ccFlag).toBeDefined();
        expect(ccFlag?.confidence).toBe(0.9);
        expect(ccFlag?.severity).toBe('critical');
        expect(ccFlag?.details).toBe('CREDIT_CARD: 1 instance(s)');
      }
    });
  });

  describe('Mixed PII Detection', () => {
    it('should detect multiple PII types in single text', async () => {
      const content: ContentInput = {
        id: createContentId('test-mixed'),
        text: 'Contact john@test.com at 555-123-4567. SSN: 123-45-6789',
      };

      const flags = await detector.detect(content);

      expect(flags).toHaveLength(3);
      expect(flags.map((f) => f.category)).toContain('pii_email');
      expect(flags.map((f) => f.category)).toContain('pii_phone');
      expect(flags.map((f) => f.category)).toContain('pii_ssn');
    });
  });

  describe('Edge Cases', () => {
    it('should return empty array for clean text', async () => {
      const content: ContentInput = {
        id: createContentId('test-clean'),
        text: 'This is completely clean text with no PII',
      };

      const flags = await detector.detect(content);
      expect(flags).toHaveLength(0);
    });

    it('should be disabled when config.enabled is false', async () => {
      const disabledDetector = new PiiDetector('pii', {
        ...mockConfig,
        enabled: false,
      });

      const content: ContentInput = {
        id: createContentId('test-disabled'),
        text: 'Email me at test@example.com',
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
  });
});
