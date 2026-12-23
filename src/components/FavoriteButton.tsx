"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleSaveProperty } from "@/app/actions/saved";
import styles from "./FavoriteButton.module.css";

interface FavoriteButtonProps {
  propertyId: string;
  initialSaved: boolean;
  onToggle?: (propertyId: string, nextSaved: boolean) => void;
}

export default function FavoriteButton({
  propertyId,
  initialSaved,
  onToggle,
}: FavoriteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(initialSaved);

  useEffect(() => {
    setSaved(initialSaved);
  }, [initialSaved]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isPending) return;

    const previousSaved = saved;
    const nextSaved = !previousSaved;
    setSaved(nextSaved);
    onToggle?.(propertyId, nextSaved);

    startTransition(async () => {
      try {
        const result = await toggleSaveProperty(propertyId);
        if (result.requiresAuth) {
          setSaved(previousSaved);
          onToggle?.(propertyId, previousSaved);
          router.push("/sign-in");
          return;
        }
        setSaved(result.saved);
        onToggle?.(propertyId, result.saved);
      } catch {
        setSaved(previousSaved);
        onToggle?.(propertyId, previousSaved);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={saved ? "Remove from saved" : "Save property"}
      className={`${styles.btn} ${saved ? styles.saved : ""}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
