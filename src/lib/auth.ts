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
      <p>Hi ${user.name || "there"},</p>
      <p>Click the button below to reset your WeHouse password:</p>
      <p><a href="${url}">Reset password</a></p>
      <p>If you didn't request this, you can safely ignore this email.</p>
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