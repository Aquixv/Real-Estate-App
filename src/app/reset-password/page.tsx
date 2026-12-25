"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const labelStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "var(--text-primary)",
};

const inputStyle: React.CSSProperties = {
  padding: "0.75rem 0.9rem",
  borderRadius: "8px",
  border: "1px solid var(--border-strong)",
  background: "var(--bg-subtle)",
  color: "var(--text-primary)",
  fontSize: "0.95rem",
};

const primaryLinkStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0.8rem 1rem",
  borderRadius: "8px",
  background: "var(--text-primary)",
  color: "var(--bg-card)",
  fontSize: "0.95rem",
  fontWeight: 600,
  textDecoration: "none",
};

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const urlError = searchParams.get("error");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (urlError || !token) {
    return (
      <>
        <div>
          <h1
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "1.75rem",
              color: "var(--text-primary)",
              marginBottom: "0.4rem",
            }}
          >
            Link expired
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              lineHeight: 1.5,
            }}
          >
            This password reset link is invalid or has already been used.
            Request a fresh one to continue.
          </p>
        </div>

        <Link href="/forgot-password" style={primaryLinkStyle}>
          Request a new link
        </Link>

        <Link
          href="/sign-in"
          style={{
            color: "var(--text-muted)",
            fontSize: "0.85rem",
            textAlign: "center",
            textDecoration: "none",
          }}
        >
          Back to sign in
        </Link>
      </>
    );
  }

  if (success) {
    return (
      <>
        <div>
          <h1
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "1.75rem",
              color: "var(--text-primary)",
              marginBottom: "0.4rem",
            }}
          >
            Password updated
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              lineHeight: 1.5,
            }}
          >
            Your password has been changed. You can now sign in with your new
            credentials.
          </p>
        </div>

        <Link href="/sign-in" style={primaryLinkStyle}>
          Sign in
        </Link>
      </>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        setError(error.message || "Could not reset password. Try a new link.");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div>
        <h1
          style={{
            fontFamily: "var(--font-playfair), serif",
            fontSize: "1.75rem",
            color: "var(--text-primary)",
            marginBottom: "0.4rem",
          }}
        >
          Reset password
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "0.9rem",
            lineHeight: 1.5,
          }}
        >
          Choose a new password with at least 8 characters.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.4rem",
          }}
        >
          <label htmlFor="password" style={labelStyle}>
            New password
          </label>
          <input
            id="password"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.4rem",
          }}
        >
          <label htmlFor="confirmPassword" style={labelStyle}>
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        {error && (
          <p style={{ color: "#ef4444", fontSize: "0.85rem" }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "0.8rem 1rem",
            borderRadius: "8px",
            border: "none",
            background: "var(--text-primary)",
            color: "var(--bg-card)",
            fontSize: "0.95rem",
            fontWeight: 600,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Updating..." : "Reset password"}
        </button>

        <Link
          href="/sign-in"
          style={{
            color: "var(--text-muted)",
            fontSize: "0.85rem",
            textAlign: "center",
            textDecoration: "none",
          }}
        >
          Back to sign in
        </Link>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <main
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.25rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "12px",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        <Suspense
          fallback={
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Loading...
            </p>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}
