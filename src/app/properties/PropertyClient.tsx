"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@/components/FavoriteButton";
import CustomSelect from "@/components/CustomSelect";
import type { Property } from "@/generated/prisma/client";
import styles from "./properties.module.css";

const NIGERIAN_STATES = ["Lagos", "Abuja", "Rivers", "Oyo", "Ogun", "Enugu"];

const STATE_OPTIONS = [
  { label: "All states", value: "All" },
  ...NIGERIAN_STATES.map((st) => ({ label: st, value: st })),
];

const CATEGORY_OPTIONS = [
  { label: "All categories", value: "All" },
  { label: "For Sale", value: "For Sale" },
  { label: "For Rent", value: "For Rent" },
];

const TYPE_OPTIONS = [
  { label: "Any type", value: "All" },
  { label: "Flat / Apartment", value: "Flat / Apartment" },
  { label: "House", value: "House" },
  { label: "Land", value: "Land" },
  { label: "Commercial", value: "Commercial" },
];

const MAX_PRICE_OPTIONS = [
  { label: "Any price", value: "All" },
  { label: "Up to ₦5M", value: "5000000" },
  { label: "Up to ₦20M", value: "20000000" },
  { label: "Up to ₦200M", value: "200000000" },
  { label: "Up to ₦500M", value: "500000000" },
];

const BED_OPTIONS = [
  { label: "Any beds", value: "All" },
  { label: "1+ Beds", value: "1" },
  { label: "2+ Beds", value: "2" },
  { label: "3+ Beds", value: "3" },
  { label: "4+ Beds", value: "4" },
];

const SORT_OPTIONS = [
  { label: "Sort: Default", value: "default" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

const LocationIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const BedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"></path>
  </svg>
);

const BathIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"></path>
    <line x1="10" y1="5" x2="8" y2="7"></line>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <line x1="7" y1="19" x2="7" y2="21"></line>
    <line x1="17" y1="19" x2="17" y2="21"></line>
  </svg>
);

const PlotIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 3 3 21" />
    <path d="M21 8V3h-5" />
    <path d="M3 16v5h5" />
  </svg>
);

const StarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
  </svg>
);

const FilterIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="7" y1="12" x2="17" y2="12" />
    <line x1="10" y1="18" x2="14" y2="18" />
  </svg>
);
const ToiletIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18" />
    <path d="M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8" />
  </svg>
);

const ParkingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
  </svg>
);

interface PropertiesClientProps {
  initialProperties: Property[];
  initialSavedIds: string[];
}

export default function PropertiesClient({
  initialProperties,
  initialSavedIds,
}: PropertiesClientProps) {
  const searchParams = useSearchParams();

  const [searchState, setSearchState] = useState(searchParams.get("state") || "All");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [type, setType] = useState(searchParams.get("type") || "All");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "All");
  const [minBeds, setMinBeds] = useState(searchParams.get("minBeds") || "All");
  const [agent, setAgent] = useState(searchParams.get("agent") || "All");
  const [sortBy, setSortBy] = useState("default");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    setSearchState(searchParams.get("state") || "All");
    setCategory(searchParams.get("category") || "All");
    setType(searchParams.get("type") || "All");
    setMaxPrice(searchParams.get("maxPrice") || "All");
    setMinBeds(searchParams.get("minBeds") || "All");
    setAgent(searchParams.get("agent") || "All");
  }, [searchParams]);

  useEffect(() => {
    document.body.style.overflow = isFilterOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFilterOpen]);

  const agentOptions = useMemo(() => {
  const unique = Array.from(new Set(initialProperties.map((p) => p.agentName))).sort();
  return [
    { label: "All agents", value: "All" },
    ...unique.map((name) => ({ label: name, value: name })),
  ];
}, [initialProperties]);


  const clearFilters = () => {
    setSearchState("All");
    setCategory("All");
    setType("All");
    setMaxPrice("All");
    setMinBeds("All");
    setAgent("All");
    setSortBy("default");
  };

  const filteredProperties = useMemo(() => {
    return initialProperties
      .filter((prop) => {
        if (searchState !== "All" && prop.state !== searchState) return false;
        if (category !== "All" && prop.category !== category) return false;
        if (type !== "All" && prop.type !== type) return false;
        if (maxPrice !== "All" && prop.price > Number(maxPrice)) return false;
        if (minBeds !== "All" && prop.beds < Number(minBeds)) return false;
        if (agent !== "All" && prop.agentName !== agent) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        return 0;
      });
  }, [initialProperties, searchState, category, type, maxPrice, minBeds, agent, sortBy]);

  const formatPrice = (price: number) => `₦${price.toLocaleString()}`;

  const activeFilterCount = [searchState, category, type, maxPrice, minBeds, agent].filter(
    (val) => val !== "All"
  ).length;

  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          {agent !== "All" ? `Properties by ${agent}` : "Property in Nigeria"}
        </h1>
        <p className={styles.subtitle}>
          Browse verified flats, houses, land, and commercial properties for sale and rent. Contact agents directly.
        </p>

        <div className={styles.pillRow}>
          <span className={styles.pillLabel}>Browse by state:</span>
          <div className={styles.pills}>
            <button
              type="button"
              className={`${styles.pill} ${searchState === "All" ? styles.pillActive : ""}`}
              onClick={() => setSearchState("All")}
            >
              All States
            </button>
            {NIGERIAN_STATES.map((st) => (
              <button
                key={st}
                type="button"
                className={`${styles.pill} ${searchState === st ? styles.pillActive : ""}`}
                onClick={() => setSearchState(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className={styles.contentGrid}>
        <section className={styles.listingsColumn}>
          <div className={styles.resultsBar}>
            <span className={styles.resultsCount}>
  Showing <strong>{filteredProperties.length}</strong>{" "}
  {filteredProperties.length === 1 ? "property" : "properties"}
  {agent !== "All" && (
    <>
      {" "}from <strong>{agent}</strong>
      <button
        type="button"
        onClick={() => setAgent("All")}
        className={styles.clearLink}
        style={{ marginLeft: "0.5rem" }}
      >
        (Clear)
      </button>
    </>
  )}
</span>


            <div className={styles.resultsControls}>
              <button
                type="button"
                className={styles.mobileFilterBtn}
                onClick={() => setIsFilterOpen(true)}
              >
                <FilterIcon />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className={styles.filterBadge}>{activeFilterCount}</span>
                )}
              </button>

              <CustomSelect
                options={SORT_OPTIONS}
                value={sortBy}
                onChange={setSortBy}
                align="right"
              />
            </div>
          </div>

          {filteredProperties.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No properties match your filters</h3>
              <p>Try adjusting your price range or clearing your filters.</p>
              <button type="button" onClick={clearFilters} className={styles.clearBtn}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className={styles.cardsStack}>
              {filteredProperties.map((prop) => {
                const isLand = prop.type === "Land";

                return (
                  <article key={prop.id} className={styles.card}>
                    <Link href={`/properties/${prop.id}`} className={styles.cardImageWrapper}>
                      <FavoriteButton
                        propertyId={prop.id}
                        initialSaved={initialSavedIds.includes(prop.id)}
                      />
                      <Image
                        src={prop.image}
                        alt={prop.title}
                        fill
                        className={styles.cardImage}
                      />
                      {prop.isPremium && (
                        <span
                          className={styles.premiumBadge}
                          style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                        >
                          <StarIcon /> Premium
                        </span>
                      )}
                    </Link>

                    <div className={styles.cardContent}>
                      <div>
                        <div className={styles.priceRow}>
                          <h2 className={styles.price}>{formatPrice(prop.price)}</h2>
                          <span className={styles.categoryTag}>{prop.category}</span>
                        </div>
                        <p className={styles.typeText}>{prop.type}</p>

                        <Link href={`/properties/${prop.id}`} className={styles.cardTitle}>
                          {prop.title}
                        </Link>
                        <p className={styles.cardDesc}>{prop.description}</p>
                        <p
                          style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                          className={styles.cardLocation}
                        >
                          <LocationIcon /> {prop.location}
                        </p>
                      </div>

                      <div>
                        <div className={styles.specsRow}>
                          {isLand ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                              <PlotIcon /> {prop.plotSize || "Plot"}
                            </span>
                          ) : (
                            <>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <BedIcon /> {prop.beds} Beds
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <BathIcon /> {prop.baths} {prop.baths === 1 ? "bath" : "baths"}
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                               <ToiletIcon/>
                                {prop.toilets} Toilets
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <ParkingIcon/>
                                {prop.parking} Parking
                              </span>
                            </>
                          )}
                        </div>

                        <div className={styles.cardFooter}>
                          <span className={styles.agentName}>{prop.agentName}</span>
                          <div className={styles.actionButtons}>
                            <a href={`tel:+${prop.agentPhone}`} className={styles.callBtn}>
                              Call
                            </a>
                            <a
                              href={`https://wa.me/${prop.agentPhone}?text=${encodeURIComponent(
                                `Hi, I'm interested in: ${prop.title}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.whatsappBtn}
                            >
                              Contact Agent
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {isFilterOpen && (
          <div
            className={styles.filterBackdrop}
            onClick={() => setIsFilterOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`${styles.filterSidebar} ${
            isFilterOpen ? styles.filterSidebarOpen : ""
          }`}
        >
          <div className={styles.drawerHandle} aria-hidden="true" />

          <div className={styles.filterHeader}>
            <h3>Advanced Filters</h3>
            <div className={styles.filterHeaderActions}>
              <button type="button" onClick={clearFilters} className={styles.clearLink}>
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className={styles.closeDrawerBtn}
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>
          </div>

          <div className={styles.filterBody}>
            <div className={styles.filterGroup}>
              <label>State</label>
              <CustomSelect
                options={STATE_OPTIONS}
                value={searchState}
                onChange={setSearchState}
              />
            </div>

            <div className={styles.filterGroup}>
              <label>Category</label>
              <CustomSelect
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={setCategory}
              />
            </div>

            <div className={styles.filterGroup}>
              <label>Property Type</label>
              <CustomSelect
                options={TYPE_OPTIONS}
                value={type}
                onChange={setType}
              />
            </div>

            <div className={styles.filterGroup}>
              <label>Max Price</label>
              <CustomSelect
                options={MAX_PRICE_OPTIONS}
                value={maxPrice}
                onChange={setMaxPrice}
              />
            </div>

            <div className={styles.filterGroup}>
              <label>Bedrooms</label>
              <div className={styles.filterGroup}>
  <label>Agent</label>
  <CustomSelect
    options={agentOptions}
    value={agent}
    onChange={setAgent}
  />
</div>

              <CustomSelect
                options={BED_OPTIONS}
                value={minBeds}
                onChange={setMinBeds}
              />
            </div>
          </div>

          <div className={styles.mobileApplyBar}>
            <button
              type="button"
              className={styles.applyBtn}
              onClick={() => setIsFilterOpen(false)}
            >
              Show {filteredProperties.length}{" "}
              {filteredProperties.length === 1 ? "property" : "properties"}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
