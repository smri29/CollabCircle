import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import type { BoloyLanguage } from './boloy.types';

class BoloyHistoryMessageDto {
  @IsEnum(['user', 'assistant'])
  role!: 'user' | 'assistant';

  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  content!: string;
}

export class BoloyChatDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  message!: string;

  @IsOptional()
  @IsEnum(['auto', 'en', 'bn'])
  language: BoloyLanguage = 'auto';

  @IsString()
  @Matches(/^[a-zA-Z0-9_-]{1,128}$/)
  conversation_id!: string;

  @IsArray()
  @ArrayMaxSize(24)
  @ValidateNested({ each: true })
  @Type(() => BoloyHistoryMessageDto)
  history: BoloyHistoryMessageDto[] = [];
}
