import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty({ message: 'Nom du projet requis' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Description du projet requise' })
  description!: string;
}
