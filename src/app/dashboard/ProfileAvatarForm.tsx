"use client";

import { useState, useRef, useEffect } from "react";
import UserAvatar from "@/components/UserAvatar";
import { updateProfileImage } from "./actions";
import styles from "./ProfileAvatarForm.module.css";

const MAX_AVATAR_MB = 3;

interface ProfileAvatarFormProps {
  name: string;
  initialImage: string | null;
}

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

export default function ProfileAvatarForm({
  name,
  initialImage,
}: ProfileAvatarFormProps) {
  const [image, setImage] = useState(initialImage);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleChooseFile = () => {
    setOpen(false);
    fileInputRef.current?.click();
  };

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
      setError(`Avatar must be ${MAX_AVATAR_MB}MB or smaller.`);
      return;
    }

    setBusy(true);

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
      await updateProfileImage(data.secure_url);
      setImage(data.secure_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update photo.");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setOpen(false);
    setBusy(true);
    setError(null);
    try {
      await updateProfileImage(null);
      setImage(null);
    } catch {
      setError("Could not remove photo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        disabled={busy}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profile photo options"
      >
        <UserAvatar src={image} name={name} size={68} />
        <span className={styles.editBadge} aria-hidden="true">
          <CameraIcon />
        </span>
        {busy && <span className={styles.savingOverlay}>...</span>}
      </button>

      {/* Kept outside the dropdown so closing the menu doesn't unmount it */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        disabled={busy}
        className={styles.hiddenInput}
      />

      {open && (
        <div className={styles.menu} role="menu">
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={handleChooseFile}
          >
            {image ? "Change photo" : "Upload photo"}
          </button>

          {image && (
            <button
              type="button"
              role="menuitem"
              className={`${styles.menuItem} ${styles.dangerItem}`}
              onClick={handleRemove}
            >
              Remove photo
            </button>
          )}
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
