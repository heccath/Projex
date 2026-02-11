import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;
  private readonly fromEmail: string;
  private readonly appUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
    this.fromEmail = this.configService.get<string>('EMAIL_FROM', 'onboarding@resend.dev');
    this.appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
  }

  async sendVerificationEmail(email: string, token: string, name?: string): Promise<void> {
    const verificationUrl = `${this.appUrl}/verify-email?token=${token}`;

    const { error } = await this.resend.emails.send({
      from: this.fromEmail,
      to: email,
      subject: 'Vérifiez votre adresse email — Projex',
      html: this.buildVerificationTemplate(verificationUrl, name),
    });

    if (error) {
      this.logger.error(`Failed to send verification email to ${email}`, error);
      throw new Error(`Failed to send verification email: ${error.message}`);
    }

    this.logger.log(`Verification email sent to ${email}`);
  }

  private buildVerificationTemplate(url: string, name?: string): string {
    const greeting = name ? `Bonjour ${name},` : 'Bonjour,';

    return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px; color: #1e293b;">
  <h1 style="font-size: 24px; font-weight: 600; margin-bottom: 24px;">Projex</h1>
  <p style="font-size: 16px; line-height: 1.6;">${greeting}</p>
  <p style="font-size: 16px; line-height: 1.6;">Merci de vous être inscrit sur Projex. Cliquez sur le bouton ci-dessous pour vérifier votre adresse email :</p>
  <a href="${url}" style="display: inline-block; margin: 24px 0; padding: 12px 32px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 500;">Vérifier mon email</a>
  <p style="font-size: 14px; line-height: 1.6; color: #64748b;">Si le bouton ne fonctionne pas, copiez-collez ce lien dans votre navigateur :</p>
  <p style="font-size: 14px; word-break: break-all; color: #64748b;">${url}</p>
  <p style="font-size: 14px; line-height: 1.6; color: #64748b; margin-top: 32px;">Ce lien expire dans 24 heures. Si vous n'avez pas créé de compte, ignorez cet email.</p>
</body>
</html>`.trim();
  }
}
