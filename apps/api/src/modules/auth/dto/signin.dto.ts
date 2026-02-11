import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @IsEmail({}, { message: 'Adresse email invalide' })
  @IsNotEmpty({ message: 'Email requis' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Mot de passe requis' })
  password!: string;
}
