import { Resend } from 'resend';
import { env } from '../config/env';

const resend = new Resend(env.resendApiKey);

export interface SendVerificationEmailInput {
  email: string;
  name: string;
  verificationUrl: string;
}

export const sendVerificationEmail = async ({
  email,
  name,
  verificationUrl,
}: SendVerificationEmailInput): Promise<void> => {
  if (!env.resendApiKey) {
    throw new Error('RESEND_API_KEY_NOT_CONFIGURED');
  }

  const { data, error } = await resend.emails.send({
    from: 'Niirola <onboarding@resend.dev>',
    to: email,
    subject: 'Verify your Niirola account',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #292524;">
        <h2>Welcome to Niirola, ${name}!</h2>

        <p>
          Thank you for creating your Niirola account.
        </p>

        <p>
          Please verify your email address by clicking the button below:
        </p>

        <p>
          <a
            href="${verificationUrl}"
            style="
              display: inline-block;
              padding: 12px 20px;
              background-color: #1c1917;
              color: #ffffff;
              text-decoration: none;
              border-radius: 8px;
            "
          >
            Verify My Email
          </a>
        </p>

        <p>
          This verification link will expire in
          ${env.emailVerificationExpiresMinutes} minutes.
        </p>

        <p>
          If you did not create this account, you can safely ignore this email.
        </p>

        <p>
          Regards,<br />
          Niirola Team
        </p>
      </div>
    `,
  });

  if (error) {
    console.error('RESEND EMAIL ERROR:', error);
    throw new Error('EMAIL_SEND_FAILED');
  }

  console.log('VERIFICATION EMAIL SENT:', data?.id);
};
