import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { AUTH } from '@repo/constants';

export class UpdatePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Mot de passe actuel requis' })
  currentPassword!: string;

  @IsString()
  @MinLength(AUTH.MIN_PASSWORD_LENGTH, {
    message: `Le nouveau mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`,
  })
  @IsNotEmpty({ message: 'Nouveau mot de passe requis' })
  newPassword!: string;
}
