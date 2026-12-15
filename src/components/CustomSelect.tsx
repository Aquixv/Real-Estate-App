"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./CustomSelect.module.css";

export interface SelectOption {
  label: string;
  value: string;
}

interface CustomSelectProps {
  options: (SelectOption | string)[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  align?: "left" | "right";
  variant?: "compact" | "form" | "hero";
  style?: React.CSSProperties;
}

export default function CustomSelect({
  options,
  name,
  value,
  defaultValue,
  onChange,
  placeholder = "Select...",
  align = "left",
  variant = "compact",
  style,
}: CustomSelectProps) {
  const normalizedOptions: SelectOption[] = options.map((opt) =>
    typeof opt === "string" ? { label: opt, value: opt } : opt
  );

  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue ?? value ?? "");
  const ref = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const selected = normalizedOptions.find((o) => o.value === currentValue);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSelect = (newValue: string) => {
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
    setOpen(false);
  };

  const variantClass =
    variant === "form"
      ? styles.triggerForm
      : variant === "hero"
      ? styles.triggerHero
      : "";

  return (
    <div className={styles.wrapper} ref={ref}>
      {name && <input type="hidden" name={name} value={currentValue} />}

      <button
        type="button"
        style={style}
        className={`${styles.trigger} ${variantClass}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{selected ? selected.label : placeholder}</span>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}>
        </span>
      </button>

      {open && (
        <ul
          className={`${styles.menu} ${align === "right" ? styles.alignRight : ""}`}
          role="listbox"
        >
          {normalizedOptions.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === currentValue}
              className={`${styles.option} ${opt.value === currentValue ? styles.active : ""}`}
              onClick={() => handleSelect(opt.value)}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
