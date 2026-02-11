import { IsNotEmpty, IsString } from 'class-validator';

export class UpdatePreferenceDto {
  @IsString()
  @IsNotEmpty({ message: 'Modèle requis' })
  model!: string;
}
