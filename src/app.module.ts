import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ContentModerationModule } from './content-moderation-nestjs';

@Module({
  imports: [ContentModerationModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
