"use client";

import { useState, useRef } from "react";
import UserAvatar from "@/components/UserAvatar";
import styles from "@/app/dashboard/ProfileAvatarForm.module.css";

const MAX_AVATAR_MB = 3;

const CameraIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

interface AvatarFieldProps {
  name: string;
  inputName?: string;
}

export default function AvatarField({
  name,
  inputName = "image",
}: AvatarFieldProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > MAX_AVATAR_MB * 1024 * 1024) {
      setError(`Photo must be ${MAX_AVATAR_MB}MB or smaller.`);
      return;
    }

    setUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purpose: "avatar" }),
      });

      if (!signRes.ok) {
        const errData = await signRes.json().catch(() => ({}));
        throw new Error(errData.error || "Could not authorize upload.");
      }

      const { cloudName, apiKey, timestamp, folder, signature } =
        await signRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) {
        throw new Error("Upload failed. Please try again.");
      }

      const data = await uploadRes.json();
      setImageUrl(data.secure_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <input type="hidden" name={inputName} value={imageUrl} />

      <div className={styles.wrapper}>
        <button
          type="button"
          className={styles.trigger}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          aria-label={imageUrl ? "Change profile photo" : "Upload profile photo"}
        >
          <UserAvatar src={imageUrl || null} name={name} size={76} />
          <span className={styles.editBadge} aria-hidden="true">
            <CameraIcon />
          </span>
          {uploading && <span className={styles.savingOverlay}>...</span>}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          className={styles.hiddenInput}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
        <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
          {uploading
            ? "Uploading photo..."
            : imageUrl
            ? "Photo ready (tap to change)"
            : "Profile photo *"}
        </span>
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          JPG, PNG, or WebP (max {MAX_AVATAR_MB}MB)
        </span>
        {error && (
          <span style={{ fontSize: "0.8rem", color: "#ef4444" }}>{error}</span>
        )}
      </div>
    </div>
  );
}
