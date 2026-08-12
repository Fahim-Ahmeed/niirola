export interface SendVerificationEmailInput {
  email: string;
  name: string;
  verificationUrl: string;
}

export const sendVerificationEmail = async ({
  email,
  name,
  verificationUrl,
}: SendVerificationEmailInput) => {
  /*
   * Temporary development implementation.
   *
   * We will connect a real transactional email provider
   * in the next step.
   */

  console.log('=================================');
  console.log('EMAIL VERIFICATION');
  console.log('To:', email);
  console.log('Name:', name);
  console.log('Verification URL:', verificationUrl);
  console.log('=================================');
};
