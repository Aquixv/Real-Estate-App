"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CustomSelect from "./CustomSelect";
import styles from "./HeroSearch.module.css";

const MAX_PRICE_OPTIONS = [
  { label: "Any price", value: "All" },
  { label: "Up to ₦5M", value: "5000000" },
  { label: "Up to ₦20M", value: "20000000" },
  { label: "Up to ₦200M", value: "200000000" },
  { label: "Up to ₦500M", value: "500000000" },
];

const TYPE_OPTIONS = [
  { label: "Any type", value: "All" },
  { label: "Flat / Apartment", value: "Flat / Apartment" },
  { label: "House", value: "House" },
  { label: "Land", value: "Land" },
  { label: "Commercial", value: "Commercial" },
];

export default function HeroSearch() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"For Sale" | "For Rent">("For Sale");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    params.set("category", activeTab);

    const trimmedLocation = location.trim();
    if (trimmedLocation) {
      const formattedState =
        trimmedLocation.charAt(0).toUpperCase() + trimmedLocation.slice(1).toLowerCase();
      params.set("state", formattedState);
    }

    if (propertyType !== "All") {
      params.set("type", propertyType);
    }

    if (maxPrice !== "All") {
      params.set("maxPrice", maxPrice);
    }

    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className={styles.searchWrapper}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "For Sale" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("For Sale")}
          type="button"
        >
          Buy
        </button>
        <button
          className={`${styles.tab} ${activeTab === "For Rent" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("For Rent")}
          type="button"
        >
          Rent
        </button>
      </div>

      <form className={styles.searchForm} onSubmit={handleSearch}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Location</label>
          <input
            type="text"
            placeholder="e.g. Lagos, Abuja"
            className={styles.input}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className={styles.divider}></div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Property Type</label>
          <CustomSelect
            variant="hero"
            options={TYPE_OPTIONS}
            value={propertyType}
            onChange={setPropertyType}
          />
        </div>

        <div className={styles.divider}></div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Max Price</label>
          <CustomSelect
            variant="hero"
            options={MAX_PRICE_OPTIONS}
            value={maxPrice}
            onChange={setMaxPrice}
          />
        </div>

        <button type="submit" className={styles.searchButton}>
          Search
        </button>
      </form>
    </div>
  );
}
