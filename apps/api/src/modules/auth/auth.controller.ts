import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AUTH } from '@repo/constants';
import { AuthService } from './auth.service';
import { OAuthCallbackDto } from './dto/oauth-callback.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';
import { SignInDto } from './dto/signin.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  async register(@Body() dto: RegisterDto) {
    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email et mot de passe requis');
    }
    if (dto.password.length < AUTH.MIN_PASSWORD_LENGTH) {
      throw new BadRequestException(
        `Le mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`
      );
    }
    return this.authService.register(dto);
  }

  @Public()
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() dto: SignInDto) {
    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email et mot de passe requis');
    }
    return this.authService.signIn(dto.email, dto.password);
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    if (!dto.token) {
      throw new BadRequestException('Token requis');
    }
    await this.authService.verifyEmail(dto.token);
    return { message: 'Email vérifié avec succès' };
  }

  @Public()
  @Post('oauth/:provider/callback')
  async oauthCallback(@Param('provider') provider: string, @Body() dto: OAuthCallbackDto) {
    if (!dto.code) {
      throw new BadRequestException('Code OAuth requis');
    }

    if (provider === 'google') {
      return this.authService.handleGoogleOAuth(dto.code);
    }

    throw new BadRequestException(`Provider "${provider}" non supporté`);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshTokens(@Body() dto: RefreshTokenDto) {
    if (!dto.refreshToken) {
      throw new BadRequestException('Refresh token requis');
    }
    return this.authService.refreshTokens(dto.refreshToken);
  }

  @Get('me')
  async getMe(@CurrentUser() user: JwtPayload) {
    return this.authService.getMe(user.sub);
  }

  @Patch('me')
  async updateProfile(@CurrentUser() user: JwtPayload, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(user.sub, dto);
  }

  @Post('update-password')
  @HttpCode(HttpStatus.OK)
  async updatePassword(@CurrentUser() user: JwtPayload, @Body() dto: UpdatePasswordDto) {
    if (!dto.currentPassword || !dto.newPassword) {
      throw new BadRequestException('Mot de passe actuel et nouveau mot de passe requis');
    }
    return this.authService.updatePassword(user.sub, dto);
  }

  @Post('signout')
  @HttpCode(HttpStatus.OK)
  async signOut(@Body() body: { refreshToken?: string }) {
    await this.authService.signOut(body.refreshToken);
    return { message: 'Déconnecté' };
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  async resendVerification(@CurrentUser() user: JwtPayload) {
    await this.authService.resendVerification(user.sub);
    return { message: 'Email de vérification renvoyé' };
  }
}
