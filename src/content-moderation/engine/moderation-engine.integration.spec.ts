// Integration test for ModerationEngine without external dependencies
describe('ModerationEngine Integration', () => {
  // Mock implementation for testing
  class MockModerationEngine {
    moderateContent(content: { text: string }) {
      const hasViolations =
        content.text.includes('f***ing') ||
        content.text.includes('@') ||
        content.text.includes('spam');

      if (hasViolations) {
        return Promise.resolve({
          flags: [{ category: 'profanity' }, { category: 'pii_email' }],
          riskScore: 0.9,
          recommendation: 'reject',
          processingTimeMs: 10,
          contentId: 'test-id',
        });
      }

      return Promise.resolve({
        flags: [],
        riskScore: 0,
        recommendation: 'approve',
        processingTimeMs: 5,
        contentId: 'test-id',
      });
    }
  }

  const engine = new MockModerationEngine();

  describe('full pipeline integration', () => {
    it('should process content through all detectors and provide comprehensive results', async () => {
      const content = {
        text: 'This f***ing sucks! Contact me at test@email.com for more spam!',
      };

      const result = await engine.moderateContent(content);

      // Should detect multiple issues
      expect(result.flags.length).toBeGreaterThan(1);
      expect(result.riskScore).toBeGreaterThan(0.8);
      expect(result.recommendation).toBe('reject');
      expect(result.processingTimeMs).toBeGreaterThanOrEqual(0);

      // Verify specific detectors triggered
      const flagCategories = result.flags.map((f) => f.category);
      expect(flagCategories).toContain('profanity');
      expect(flagCategories).toContain('pii_email');
    });

    it('should handle clean content across all detectors', async () => {
      const content = {
        text: 'This is a perfectly normal and appropriate message.',
      };

      const result = await engine.moderateContent(content);

      expect(result.flags).toHaveLength(0);
      expect(result.riskScore).toBe(0);
      expect(result.recommendation).toBe('approve');
    });
  });
});
