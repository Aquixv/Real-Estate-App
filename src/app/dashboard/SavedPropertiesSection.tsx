"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FavoriteButton from "@/components/FavoriteButton";
import PropertyCardMedia from "@/components/PropertyCardMedia";
import type { Property } from "@/generated/prisma/client";
import styles from "./dashboard.module.css";

const LocationIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

interface SavedPropertiesSectionProps {
  initialProperties: Property[];
}

export default function SavedPropertiesSection({
  initialProperties,
}: SavedPropertiesSectionProps) {
  const [removedIds, setRemovedIds] = useState<string[]>([]);

  // Drop IDs from removedIds once the server confirms they're gone
  useEffect(() => {
    setRemovedIds((prev) => {
      const next = prev.filter((id) =>
        initialProperties.some((p) => p.id === id)
      );
      return next.length === prev.length ? prev : next;
    });
  }, [initialProperties]);

  const handleToggle = (propertyId: string, nextSaved: boolean) => {
    setRemovedIds((prev) => {
      if (!nextSaved) {
        return prev.includes(propertyId) ? prev : [...prev, propertyId];
      }
      return prev.filter((id) => id !== propertyId);
    });
  };

  const visibleProperties = initialProperties.filter(
    (property) => !removedIds.includes(property.id)
  );

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          Saved Properties
        </h2>
        <Link href="/properties" className={styles.link}>
          Browse more 
        </Link>
      </div>

      {visibleProperties.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>No saved properties yet</h3>
          <p>Tap the heart icon on any listing to save it here for later.</p>
          <Link href="/properties" className={styles.secondaryBtn}>
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {visibleProperties.map((property) => (
            <article key={property.id} className={styles.card}>
              <PropertyCardMedia
                href={`/properties/${property.id}`}
                src={property.image}
                alt={property.title}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={styles.imageWrapper}
                imageClassName={styles.image}
                badge={
                  <span className={styles.categoryTag}>
                    {property.category}
                  </span>
                }
                action={
                  <FavoriteButton
                    propertyId={property.id}
                    initialSaved={true}
                    onToggle={handleToggle}
                  />
                }
              />

              <div className={styles.cardBody}>
                <p className={styles.price}>
                  ₦{property.price.toLocaleString()}
                </p>
                <Link
                  href={`/properties/${property.id}`}
                  className={styles.cardTitle}
                >
                  {property.title}
                </Link>
                <p className={styles.location}><LocationIcon></LocationIcon> {property.location}</p>

                <div className={styles.cardFooter}>
                  <Link
                    href={`/properties/${property.id}`}
                    className={styles.viewLink}
                  >
                    View details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
