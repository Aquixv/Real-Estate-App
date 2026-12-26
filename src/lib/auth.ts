import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
  enabled: true,
  resetPasswordTokenExpiresIn: 15 * 60, //Resets in 15 minutes now
  async sendResetPassword({ user, url }) {
    if (process.env.NODE_ENV === "development") {
  console.log(`\n[Password Reset] ${user.email}\n${url}\n`);
}
  await transporter.sendMail({
    from: `"WeHouse" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: "Reset your WeHouse password",
    text: `Reset your password using this link:\n\n${url}\n\nIf you didn't request this, you're advised to ignore this email.`,
    html: `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0;">
    <tr>
      <td align="center" style="padding: 32px 16px;">
        <!-- Preheader (shows as inbox preview text) -->
        <div style="display: none; max-height: 0; max-width: 0; overflow: hidden; opacity: 0; font-size: 1px; line-height: 1px; color: #f4f5f7; mso-hide: all;">
          Use this link to reset your WeHouse password.
        </div>

        <!-- Card container -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px;">
          <tr>
            <td style="padding: 36px 32px;">
              <!-- Brand wordmark -->
              <p style="margin: 0 0 24px; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; color: #111827;">
                WeHouse
              </p>

              <!-- Heading -->
              <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 600; line-height: 1.3; color: #111827;">
                Reset your password
              </h1>

              <!-- Body copy -->
              <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6; color: #374151;">
                Hi ${user.name || "there"},
              </p>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #374151;">
                Click the button below to reset your WeHouse password.
              </p>

              <!-- Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 24px;">
                <tr>
                  <td align="center" style="border-radius: 8px; background-color: #111827;">
                    <a href="${url}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 12px 24px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px;">
                      Reset password
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Safety note -->
              <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #6b7280;">
                If you didn't request this, you can safely ignore this email—your password won't change.
              </p>

              <!-- Fallback link -->
              <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 0 0 16px;" />
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #9ca3af;">
              Link expires in 15 minutes.
              </p>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <p style="margin: 16px 0 0; font-size: 12px; color: #9ca3af; text-align: center;">
          &copy; ${new Date().getFullYear()} WeHouse
        </p>
      </td>
    </tr>
  </table>
`,
  });
},
},

  session: {
    expiresIn: 60 * 60 * 24,
    updateAge: 60 * 60 * 6,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "USER",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },
});