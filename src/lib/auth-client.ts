import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.SIGN_IN_APP_URL,
});

export const { signIn, signUp, signOut, useSession } = authClient;