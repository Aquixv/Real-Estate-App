"use client";

import { useState } from "react";
import styles from "./ImageUpload.module.css";

const MAX_FILE_SIZE_MB = 5;

interface ImageUploadProps {
  name?: string;
  defaultValue?: string;
  label?: string;
  purpose?: "property" | "avatar";
}


export default function ImageUpload({
  name = "image",
  defaultValue = "",
  label = "Upload image",
  purpose = "property"
}: ImageUploadProps) {
  const [imageUrl, setImageUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Image must be ${MAX_FILE_SIZE_MB}MB or smaller.`);
      return;
    }

    setUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ purpose }),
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
        {
          method: "POST",
          body: formData,
        }
      );

      if (!uploadRes.ok) {
        throw new Error("Upload to Cloudinary failed. Try again.");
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
    <div className={styles.wrapper}>
      <input type="hidden" name={name} value={imageUrl} />

      {imageUrl ? (
        <div className={styles.previewBox}>
          <img src={imageUrl} alt="Property preview" className={styles.preview} />
          <div className={styles.previewActions}>
            <label className={styles.actionBtn}>
              {uploading ? "Uploading..." : "Replace"}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className={styles.hiddenInput}
              />
            </label>
            <button
              type="button"
              onClick={() => setImageUrl("")}
              disabled={uploading}
              className={styles.removeBtn}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label className={styles.dropzone}>
          <span className={styles.dropzoneTitle}>
            {uploading ? "Uploading image..." : label}
          </span>
          <span className={styles.dropzoneHint}>
            JPG, PNG, or WebP (max {MAX_FILE_SIZE_MB}MB)
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className={styles.hiddenInput}
          />
        </label>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
