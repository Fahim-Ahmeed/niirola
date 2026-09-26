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
    from: 'Niroola <support@niroolabd.com>', // 👈 পরিবর্তন এখানে
    to: email,
    subject: 'Verify your Niroola account',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #292524;">
        <h2>Welcome to Niroola, ${name}!</h2>

        <p>
          Thank you for creating your Niroola account.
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
          Niroola Team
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

export interface SendPasswordResetEmailInput {
  email: string;
  name: string;
  resetUrl: string;
}

export const sendPasswordResetEmail = async ({
  email,
  name,
  resetUrl,
}: SendPasswordResetEmailInput): Promise<void> => {
  if (!env.resendApiKey) {
    throw new Error('RESEND_API_KEY_NOT_CONFIGURED');
  }

  const { data, error } = await resend.emails.send({
    from: 'Niroola <support@niroolabd.com>', // 👈 পরিবর্তন এখানে
    to: email,
    subject: 'Reset your Niroola password',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #292524;">
        <h2>Password reset request</h2>

        <p>Hello ${name},</p>

        <p>
          We received a request to reset your Niroola account password.
        </p>

        <p>
          <a
            href="${resetUrl}"
            style="
              display: inline-block;
              padding: 12px 20px;
              background-color: #1c1917;
              color: #ffffff;
              text-decoration: none;
              border-radius: 8px;
            "
          >
            Reset My Password
          </a>
        </p>

        <p>
          This link will expire in
          ${env.passwordResetExpiresMinutes} minutes.
        </p>

        <p>
          If you did not request a password reset,
          you can safely ignore this email.
        </p>

        <p>
          Regards,<br />
          Niroola Team
        </p>
      </div>
    `,
  });

  if (error) {
    console.error('RESEND PASSWORD RESET ERROR:', error);
    throw new Error('EMAIL_SEND_FAILED');
  }

  console.log('PASSWORD RESET EMAIL SENT:', data?.id);
};