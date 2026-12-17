"use client";

import { useState, useEffect } from "react";
import { useFormStatus } from "react-dom";

interface ConfirmDeleteButtonProps {
  label?: string;
  confirmLabel?: string;
  className?: string;
}

export default function ConfirmDeleteButton({
  label = "Delete",
  confirmLabel = "Confirm delete?",
  className,
}: ConfirmDeleteButtonProps) {
  const { pending } = useFormStatus();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(timer);
  }, [armed]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!armed) {
      e.preventDefault();
      setArmed(true);
    }
  };

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={handleClick}
      className={className}
      style={
        armed && !pending
          ? { background: "#ef4444", borderColor: "#ef4444", color: "#ffffff" }
          : undefined
      }
    >
      {pending ? "Deleting..." : armed ? confirmLabel : label}
    </button>
  );
}
