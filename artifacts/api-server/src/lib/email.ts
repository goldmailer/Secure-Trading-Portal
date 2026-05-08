import { Resend } from "resend";
import { logger } from "./logger";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationEmail(email: string, code: string): Promise<void> {
  try {
    await resend.emails.send({
      from: "Express Broker <onboarding@resend.dev>",
      to: email,
      subject: "Verify your Express Broker account",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 40px; border-radius: 12px;">
          <h1 style="color: #10b981; margin-bottom: 8px;">Express Broker</h1>
          <h2 style="color: #f8fafc; margin-bottom: 24px;">Verify Your Email</h2>
          <p style="color: #94a3b8; margin-bottom: 24px;">Enter this 6-digit code to verify your account:</p>
          <div style="background: #1e293b; border: 2px solid #10b981; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
            <span style="font-size: 36px; font-weight: bold; color: #10b981; letter-spacing: 8px;">${code}</span>
          </div>
          <p style="color: #64748b; font-size: 14px;">This code expires in 20 minutes. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send verification email");
    throw err;
  }
}

export async function sendPasswordResetEmail(email: string, token: string, baseUrl: string): Promise<void> {
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;
  try {
    await resend.emails.send({
      from: "Express Broker <onboarding@resend.dev>",
      to: email,
      subject: "Reset your Express Broker password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 40px; border-radius: 12px;">
          <h1 style="color: #10b981; margin-bottom: 8px;">Express Broker</h1>
          <h2 style="color: #f8fafc; margin-bottom: 24px;">Reset Your Password</h2>
          <p style="color: #94a3b8; margin-bottom: 24px;">Click the button below to reset your password. This link expires in 20 minutes.</p>
          <a href="${resetUrl}" style="display: inline-block; background: #10b981; color: #fff; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-bottom: 24px;">Reset Password</a>
          <p style="color: #64748b; font-size: 14px;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send password reset email");
    throw err;
  }
}
