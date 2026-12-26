"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // On older Better Auth versions, this method is named `forgetPassword`
    const { error } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Something went wrong. Please try again.");
      return;
    }

    setSubmitted(true);
  };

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
        <div>
          <h1
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "1.75rem",
              color: "var(--text-primary)",
              marginBottom: "0.4rem",
            }}
          >
            Forgot password
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              lineHeight: 1.5,
            }}
          >
            Enter your account email and we&apos;ll send you a link to reset
            your password.
          </p>
        </div>

        {submitted ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <p
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "8px",
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-strong)",
                color: "var(--text-primary)",
                fontSize: "0.9rem",
                lineHeight: 1.5,
              }}
            >
            A reset link has been sent.<br/>
            If nothing arrives within a few minutes, check your spam folder or double-check the spelling.
            </p>
            <Link
              href="/sign-in"
              style={{
                color: "var(--accent)",
                fontSize: "0.9rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
               Back to sign in
            </Link>
          </div>
        ) : (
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
              <label
                htmlFor="email"
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "var(--text-secondary)",
                }}
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "0.75rem 0.9rem",
                  borderRadius: "8px",
                  border: "1px solid var(--border-strong)",
                  background: "var(--bg-subtle)",
                  color: "var(--text-primary)",
                  fontSize: "0.95rem",
                }}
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
              {loading ? "Sending..." : "Send reset link"}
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
        )}
      </div>
    </main>
  );
}
