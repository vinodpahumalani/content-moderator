import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AnalyzeContentDto } from './content-moderation/dto';
import { ContentModerationService } from './content-moderation-nestjs';
import { ModerationResult } from './types';

@Controller()
export class AppController {
  constructor(
    private readonly contentModerationService: ContentModerationService,
  ) {}

  @Post('content/analyze')
  @HttpCode(HttpStatus.OK)
  async analyzeContent(
    @Body() content: AnalyzeContentDto,
  ): Promise<ModerationResult> {
    // Use the framework-agnostic moderation engine via NestJS service
    return this.contentModerationService.analyzeContent(content.text);
  }
}
