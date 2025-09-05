import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('content/analyze')
  @HttpCode(HttpStatus.OK)
  analyzeContent(@Body() content: any): string {
    // Implement content moderation logic here
    const moderatedContent = this.appService.moderateContent(content);
    return moderatedContent;
  }
}
