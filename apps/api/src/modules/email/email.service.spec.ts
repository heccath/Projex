import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailService } from './email.service';

// Mock Resend
vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn().mockResolvedValue({ data: { id: 'email-123' }, error: null }),
    },
  })),
}));

describe('EmailService', () => {
  let emailService: EmailService;
  let mockConfigService: { get: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockConfigService = {
      get: vi.fn().mockImplementation((key: string, fallback?: string) => {
        const config: Record<string, string> = {
          RESEND_API_KEY: 're_test_key',
          EMAIL_FROM: 'noreply@projex.test',
          APP_URL: 'http://localhost:3000',
        };
        return config[key] ?? fallback;
      }),
    };

    emailService = new EmailService(mockConfigService as unknown as ConfigService);
  });

  describe('sendVerificationEmail', () => {
    it('should send email with correct verification URL', async () => {
      await emailService.sendVerificationEmail('user@test.com', 'test-token-123', 'Test User');

      // Access the mocked Resend instance
      const resendInstance = (
        emailService as unknown as { resend: { emails: { send: ReturnType<typeof vi.fn> } } }
      ).resend;
      const sendMock = resendInstance.emails.send;

      expect(sendMock).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'noreply@projex.test',
          to: 'user@test.com',
          subject: expect.stringContaining('Vérifiez votre adresse email'),
          html: expect.stringContaining('http://localhost:3000/verify-email?token=test-token-123'),
        })
      );
    });

    it('should include user name in greeting when provided', async () => {
      await emailService.sendVerificationEmail('user@test.com', 'test-token', 'Marie');

      const resendInstance = (
        emailService as unknown as { resend: { emails: { send: ReturnType<typeof vi.fn> } } }
      ).resend;
      const sendMock = resendInstance.emails.send;

      const htmlContent = sendMock.mock.calls[0][0].html;
      expect(htmlContent).toContain('Bonjour Marie,');
    });

    it('should use generic greeting when no name provided', async () => {
      await emailService.sendVerificationEmail('user@test.com', 'test-token');

      const resendInstance = (
        emailService as unknown as { resend: { emails: { send: ReturnType<typeof vi.fn> } } }
      ).resend;
      const sendMock = resendInstance.emails.send;

      const htmlContent = sendMock.mock.calls[0][0].html;
      expect(htmlContent).toContain('Bonjour,');
      expect(htmlContent).not.toContain('Bonjour undefined');
    });
  });
});
