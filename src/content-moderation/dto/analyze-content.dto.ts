import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class AnalyzeContentDto {
  @IsNotEmpty({ message: 'Text is required' })
  @IsString({ message: 'Text must be a string' })
  @Matches(/\S+/, { message: 'Text must contain at least one word' })
  text: string;
}
