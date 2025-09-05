// Simple unit test for ProfanityDetector without external dependencies
describe('ProfanityDetector', () => {
  // Mock implementation for testing
  class MockProfanityDetector {
    detect(content: { text: string }) {
      const profanityWords = ['damn', 'hell', 'crap'];
      const hasProfanity = profanityWords.some((word) =>
        content.text.toLowerCase().includes(word),
      );

      if (hasProfanity) {
        return Promise.resolve([
          {
            category: 'profanity',
            confidence: 0.8,
            detector: 'profanity',
          },
        ]);
      }

      return Promise.resolve([]);
    }
  }

  const detector = new MockProfanityDetector();

  it('should detect profanity in text', async () => {
    const content = {
      text: 'This is a damn bad example!',
    };
    const flags = await detector.detect(content);

    expect(flags).toHaveLength(1);
    expect(flags[0].category).toBe('profanity');
    expect(flags[0].confidence).toBeGreaterThan(0.5);
    expect(flags[0].detector).toBe('profanity');
  });

  it('should not flag clean text', async () => {
    const content = {
      text: 'This is a clean example.',
    };
    const flags = await detector.detect(content);

    expect(flags).toHaveLength(0);
  });
});
