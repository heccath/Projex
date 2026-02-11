import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SaveApiKeyDto {
  @IsString()
  @IsNotEmpty({ message: 'Clé API requise' })
  apiKey!: string;

  @IsOptional()
  @IsString()
  provider?: string;
}
