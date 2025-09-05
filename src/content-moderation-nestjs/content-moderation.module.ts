import { Module } from '@nestjs/common';
import { MODERATION_ENGINE_TOKEN } from './constants';
import { ModerationEngine } from '../content-moderation/engine/moderation-engine';
import { ProfanityDetector } from '../content-moderation/detectors/profanity-detector';
import { SpamDetector } from '../content-moderation/detectors/spam-detector';
import { ToxicityDetector } from '../content-moderation/detectors/toxicity-detector';
import { PiiDetector } from '../content-moderation/detectors/pii-detector';
import { createDetectorName } from '../types';
import { ContentModerationService } from './content-moderation.service';

@Module({
  providers: [
    {
      provide: MODERATION_ENGINE_TOKEN,
      useFactory: () => {
        // Initialize the framework-agnostic ModerationEngine
        const config = ModerationEngine.createDefaultConfig();
        const engine = new ModerationEngine(config);

        // Register all detectors at boot time with their respective configurations
        engine.registerDetector(
          new ProfanityDetector(
            'profanity',
            config.detectors[createDetectorName('profanity')],
          ),
        );
        engine.registerDetector(
          new SpamDetector(
            'spam',
            config.detectors[createDetectorName('spam')],
          ),
        );
        engine.registerDetector(
          new ToxicityDetector(
            'toxicity',
            config.detectors[createDetectorName('toxicity')],
          ),
        );
        engine.registerDetector(
          new PiiDetector('pii', config.detectors[createDetectorName('pii')]),
        );

        return engine;
      },
    },
    ContentModerationService,
  ],
  exports: [ContentModerationService, MODERATION_ENGINE_TOKEN],
})
export class ContentModerationModule {}
