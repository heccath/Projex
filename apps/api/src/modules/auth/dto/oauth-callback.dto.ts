import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class OAuthCallbackDto {
  @IsString()
  @IsNotEmpty({ message: 'Code OAuth requis' })
  code!: string;

  @IsOptional()
  @IsString()
  state?: string;
}
