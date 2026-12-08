"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleSaveProperty } from "@/app/actions/saved";
import styles from "./propertyDetail.module.css";
import { submitReport } from "@/app/actions/report";

interface PropertyActionsProps {
  propertyId: string;
  initialSaved: boolean;
}

export default function PropertyActions({
  propertyId,
  initialSaved,
}: PropertyActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(initialSaved);
  const [copied, setCopied] = useState(false);
  const [reported, setReported] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
const [reportReason, setReportReason] = useState("Fake or scam listing");
const [reportDetails, setReportDetails] = useState("");

const handleReportSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  startTransition(async () => {
    const fd = new FormData();
    fd.append("propertyId", propertyId);
    fd.append("reason", reportReason);
    fd.append("details", reportDetails);
    const res = await submitReport(fd);
    if (res.ok) {
      setReported(true);
      setShowReportModal(false);
    }
  });
};
  const handleSave = () => {
    startTransition(async () => {
      const result = await toggleSaveProperty(propertyId);
      if (result.requiresAuth) {
        router.push("/sign-in");
        return;
      }
      setSaved(result.saved);
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard is blocked
    }
  };

  const handleReport = () => {
    if (!reported) setReported(true);
  };

  return (
    <div className={styles.actionPillGroup}>
      {showReportModal && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
      padding: "1rem",
    }}
  >
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "12px",
        padding: "1.75rem",
        width: "100%",
        maxWidth: "440px",
      }}
    >
      <h3 style={{ marginBottom: "0.75rem", color: "var(--text-primary)" }}>
        Report Listing
      </h3>
      <form onSubmit={handleReportSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <select
          value={reportReason}
          onChange={(e) => setReportReason(e.target.value)}
          style={{
            padding: "0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--border-strong)",
            background: "var(--bg-subtle)",
            color: "var(--text-primary)",
          }}
        >
          <option value="Fake or scam listing">Fake or scam listing</option>
          <option value="Already sold / rented">Already sold / rented</option>
          <option value="Misleading price or photos">Misleading price or photos</option>
          <option value="Duplicate / spam">Duplicate / spam</option>
          <option value="Other">Other</option>
        </select>

        <textarea
          rows={3}
          placeholder="Additional details (optional)..."
          value={reportDetails}
          onChange={(e) => setReportDetails(e.target.value)}
          style={{
            padding: "0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--border-strong)",
            background: "var(--bg-subtle)",
            color: "var(--text-primary)",
            fontFamily: "inherit",
          }}
        />

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={() => setShowReportModal(false)}
            className={styles.actionPill}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            style={{
              padding: "0.6rem 1.25rem",
              borderRadius: "8px",
              border: "none",
              background: "#ef4444",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {isPending ? "Sending..." : "Submit Report"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
      <button
        type="button"
        onClick={handleSave}
        disabled={isPending}
        className={`${styles.actionPill} ${saved ? styles.actionPillSaved : ""}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        <span>{saved ? "Saved" : "Save"}</span>
      </button>

      <button type="button" onClick={handleShare} className={styles.actionPill}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
        <span>{copied ? "Link copied!" : "Share"}</span>
      </button>

      <button
        type="button"
        onClick={() => setShowReportModal(true)}
        disabled={reported}
        className={styles.actionPill}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
        <span>{reported ? "Reported" : "Report"}</span>
      </button>
    </div>
  );
}