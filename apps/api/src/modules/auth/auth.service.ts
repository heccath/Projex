import { randomUUID } from 'crypto';
import { EmailService } from '@/modules/email/email.service';
import { PrismaService } from '@/prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { AUTH, AUTH_PROVIDER, TOKEN_TYPE, USER_ROLE } from '@repo/constants';
import { RegisterDto } from './dto/register.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    avatar: string | null;
    emailVerified: boolean;
    provider: string | null;
    metadata: { tenantId: string; role: string };
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
      this.configService.get<string>('GOOGLE_CLIENT_SECRET')
    );
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.prisma.client.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const passwordHash = await bcrypt.hash(dto.password, AUTH.BCRYPT_ROUNDS);

    const user = await this.prisma.client.user.create({
      data: {
        email: dto.email,
        name: dto.name ?? null,
        passwordHash,
        provider: AUTH_PROVIDER.EMAIL,
      },
    });

    const { tenant, userTenant } = await this.createDefaultTenant(user.id, user.name ?? user.email);

    await this.sendVerificationToken(user.email, user.name);

    const tokens = await this.generateTokens(user.id, user.email, tenant.id, userTenant.role);

    this.logger.log(`User registered: ${user.email}`);

    return this.buildAuthResponse(user, tenant.id, userTenant.role, tokens);
  }

  async signIn(email: string, password: string): Promise<AuthResponse> {
    const user = await this.prisma.client.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const userTenant = await this.prisma.client.userTenant.findFirst({
      where: { userId: user.id },
    });

    if (!userTenant) {
      throw new UnauthorizedException('Aucun tenant associé');
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      userTenant.tenantId,
      userTenant.role
    );

    this.logger.log(`User signed in: ${user.email}`);

    return this.buildAuthResponse(user, userTenant.tenantId, userTenant.role, tokens);
  }

  async verifyEmail(token: string): Promise<void> {
    const verificationToken = await this.prisma.client.verificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) {
      throw new UnauthorizedException('Token de vérification invalide');
    }

    if (verificationToken.expiresAt < new Date()) {
      await this.prisma.client.verificationToken.delete({
        where: { id: verificationToken.id },
      });
      throw new UnauthorizedException('Token de vérification expiré');
    }

    await this.prisma.client.user.update({
      where: { email: verificationToken.email },
      data: { emailVerified: new Date() },
    });

    await this.prisma.client.verificationToken.delete({
      where: { id: verificationToken.id },
    });

    this.logger.log(`Email verified: ${verificationToken.email}`);
  }

  async resendVerification(userId: string): Promise<void> {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    if (user.emailVerified) {
      return;
    }

    await this.prisma.client.verificationToken.deleteMany({
      where: { email: user.email, type: TOKEN_TYPE.EMAIL_VERIFICATION },
    });

    await this.sendVerificationToken(user.email, user.name);

    this.logger.log(`Verification email resent to: ${user.email}`);
  }

  async handleGoogleOAuth(code: string): Promise<AuthResponse> {
    const redirectUri = this.configService.get<string>(
      'GOOGLE_REDIRECT_URI',
      `${this.configService.get<string>('APP_URL', 'http://localhost:3000')}/auth/callback/google`
    );

    const { tokens } = await this.googleClient.getToken({
      code,
      redirect_uri: redirectUri,
    });

    const ticket = await this.googleClient.verifyIdToken({
      idToken: tokens.id_token!,
      audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new UnauthorizedException("Impossible de récupérer l'email Google");
    }

    let user = await this.prisma.client.user.findUnique({
      where: { email: payload.email },
    });

    let tenantId: string;
    let role: string;

    if (user) {
      await this.prisma.client.user.update({
        where: { id: user.id },
        data: {
          name: user.name ?? payload.name ?? null,
          image: payload.picture ?? user.image,
          provider: AUTH_PROVIDER.GOOGLE,
          emailVerified: user.emailVerified ?? new Date(),
        },
      });

      const userTenant = await this.prisma.client.userTenant.findFirst({
        where: { userId: user.id },
      });
      tenantId = userTenant!.tenantId;
      role = userTenant!.role;
    } else {
      user = await this.prisma.client.user.create({
        data: {
          email: payload.email,
          name: payload.name ?? null,
          image: payload.picture ?? null,
          provider: AUTH_PROVIDER.GOOGLE,
          emailVerified: new Date(),
        },
      });

      const { tenant, userTenant } = await this.createDefaultTenant(
        user.id,
        user.name ?? user.email
      );
      tenantId = tenant.id;
      role = userTenant.role;
    }

    const jwtTokens = await this.generateTokens(user.id, user.email, tenantId, role);

    this.logger.log(`Google OAuth login: ${user.email}`);

    return this.buildAuthResponse(user, tenantId, role, jwtTokens);
  }

  async refreshTokens(refreshToken: string): Promise<AuthResponse> {
    const storedToken = await this.prisma.client.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!storedToken) {
      throw new UnauthorizedException('Refresh token invalide');
    }

    if (storedToken.expiresAt < new Date()) {
      await this.prisma.client.refreshToken.delete({
        where: { id: storedToken.id },
      });
      throw new UnauthorizedException('Refresh token expiré');
    }

    await this.prisma.client.refreshToken.delete({
      where: { id: storedToken.id },
    });

    const user = await this.prisma.client.user.findUnique({
      where: { id: storedToken.userId },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    const userTenant = await this.prisma.client.userTenant.findFirst({
      where: { userId: user.id },
    });

    if (!userTenant) {
      throw new UnauthorizedException('Aucun tenant associé');
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      userTenant.tenantId,
      userTenant.role
    );

    return this.buildAuthResponse(user, userTenant.tenantId, userTenant.role, tokens);
  }

  async signOut(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.prisma.client.refreshToken
        .delete({ where: { token: refreshToken } })
        .catch(() => {});
    }
  }

  async getMe(userId: string) {
    return this.getUserProfile(userId);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    await this.prisma.client.user.update({
      where: { id: userId },
      data: { name: dto.name },
    });

    this.logger.log(`Profile updated: ${user.email}`);

    return this.getUserProfile(userId);
  }

  async updatePassword(userId: string, dto: UpdatePasswordDto) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    if (!user.passwordHash) {
      throw new BadRequestException(
        'Changement de mot de passe non disponible pour les comptes OAuth'
      );
    }

    const isCurrentValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      throw new BadRequestException('Mot de passe actuel incorrect');
    }

    if (dto.newPassword.length < AUTH.MIN_PASSWORD_LENGTH) {
      throw new BadRequestException(
        `Le mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`
      );
    }

    const newHash = await bcrypt.hash(dto.newPassword, AUTH.BCRYPT_ROUNDS);

    await this.prisma.client.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    this.logger.log(`Password updated: ${user.email}`);

    return { message: 'Mot de passe mis à jour' };
  }

  private async getUserProfile(userId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      include: { tenants: { include: { tenant: true } } },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    const activeTenant = user.tenants[0];

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.image,
      emailVerified: !!user.emailVerified,
      provider: user.provider,
      metadata: {
        tenantId: activeTenant?.tenantId,
        role: activeTenant?.role,
        tenantName: activeTenant?.tenant?.name,
      },
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  private async createDefaultTenant(userId: string, nameHint: string) {
    const tenant = await this.prisma.client.tenant.create({
      data: { name: `${nameHint}` },
    });

    const userTenant = await this.prisma.client.userTenant.create({
      data: {
        userId,
        tenantId: tenant.id,
        role: USER_ROLE.ADMIN,
      },
    });

    return { tenant, userTenant };
  }

  private async sendVerificationToken(email: string, name?: string | null): Promise<void> {
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + AUTH.VERIFICATION_TOKEN_EXPIRY * 1000);

    await this.prisma.client.verificationToken.create({
      data: {
        token,
        email,
        type: TOKEN_TYPE.EMAIL_VERIFICATION,
        expiresAt,
      },
    });

    await this.emailService.sendVerificationEmail(email, token, name ?? undefined);
  }

  private async generateTokens(
    userId: string,
    email: string,
    tenantId: string,
    role: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: userId, email, tenantId, role };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: AUTH.ACCESS_TOKEN_EXPIRY,
    });

    const refreshToken = randomUUID();
    const expiresAt = new Date(Date.now() + AUTH.REFRESH_TOKEN_EXPIRY * 1000);

    await this.prisma.client.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  private buildAuthResponse(
    user: {
      id: string;
      email: string;
      name: string | null;
      image?: string | null;
      provider?: string | null;
      emailVerified?: Date | null;
    },
    tenantId: string,
    role: string,
    tokens: { accessToken: string; refreshToken: string }
  ): AuthResponse {
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.image ?? null,
        emailVerified: !!user.emailVerified,
        provider: user.provider ?? null,
        metadata: { tenantId, role },
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: AUTH.ACCESS_TOKEN_EXPIRY,
    };
  }
}
