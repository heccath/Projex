import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { AUTH } from '@repo/constants';

export class RegisterDto {
  @IsEmail({}, { message: 'Adresse email invalide' })
  @IsNotEmpty({ message: 'Email requis' })
  email!: string;

  @IsString()
  @MinLength(AUTH.MIN_PASSWORD_LENGTH, {
    message: `Le mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`,
  })
  @IsNotEmpty({ message: 'Mot de passe requis' })
  password!: string;

  @IsOptional()
  @IsString()
  name?: string;
}
