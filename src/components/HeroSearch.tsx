"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CustomSelect from "./CustomSelect";
import {
  STATE_OPTIONS,
  TYPE_OPTIONS,
  MAX_PRICE_OPTIONS,
} from "@/lib/constants";
import styles from "./HeroSearch.module.css";

export default function HeroSearch() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"For Sale" | "For Rent">("For Sale");
  const [selectedState, setSelectedState] = useState("All");
  const [propertyType, setPropertyType] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    params.set("category", activeTab);

    if (selectedState !== "All") {
      params.set("state", selectedState);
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
          <label className={styles.label}>State</label>
          <CustomSelect
            variant="hero"
            options={STATE_OPTIONS}
            value={selectedState}
            onChange={setSelectedState}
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
