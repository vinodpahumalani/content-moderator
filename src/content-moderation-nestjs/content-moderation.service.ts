import { Injectable, Inject } from '@nestjs/common';
import { ModerationEngine } from '../content-moderation/engine/moderation-engine';
import { ContentInput, ModerationResult, createContentId } from '../types';
import { MODERATION_ENGINE_TOKEN } from './constants';

@Injectable()
export class ContentModerationService {
  constructor(
    @Inject(MODERATION_ENGINE_TOKEN)
    private readonly moderationEngine: ModerationEngine,
  ) {}

  async analyzeContent(
    text: string,
    contentId?: string,
  ): Promise<ModerationResult> {
    const input: ContentInput = {
      id: createContentId(contentId || this.generateContentId()),
      text,
    };

    return this.moderationEngine.moderateContent(input);
  }

  private generateContentId(): string {
    return `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
