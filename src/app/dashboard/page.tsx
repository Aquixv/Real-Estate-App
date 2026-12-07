import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleSaveProperty } from "@/app/actions/saved";
import styles from "./dashboard.module.css";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const user = session.user;
  const isAgent = user.role === "AGENT" || user.role === "ADMIN";

  const savedRows = await prisma.savedProperty.findMany({
    where: { userId: user.id },
    include: { property: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div>
          <span className={styles.roleBadge}>{user.role}</span>
          <h1 className={styles.title}>Welcome, {user.name}</h1>
          <p className={styles.subtitle}>{user.email}</p>
        </div>

        <div className={styles.headerActions}>
          {isAgent ? (
            <Link href="/dashboard/new" className={styles.primaryBtn}>
              + Post a Property
            </Link>
          ) : (
            <Link href="/become-agent" className={styles.primaryBtn}>
              Become an Agent
            </Link>
          )}
        </div>
      </header>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            Saved Properties ({savedRows.length})
          </h2>
          <Link href="/properties" className={styles.link}>
            Browse more →
          </Link>
        </div>

        {savedRows.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No saved properties yet</h3>
            <p>
              Tap the Save button on any listing to keep track of it here.
            </p>
            <Link href="/properties" className={styles.secondaryBtn}>
              Explore Listings
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {savedRows.map(({ property }) => {
              const removeSaved = async () => {
                "use server";
                await toggleSaveProperty(property.id);
              };

              return (
                <article key={property.id} className={styles.card}>
                  <Link href={`/properties/${property.id}`} className={styles.imageWrapper}>
                    <Image
                      src={property.image}
                      alt={property.title}
                      fill
                      className={styles.image}
                    />
                    <span className={styles.categoryTag}>{property.category}</span>
                  </Link>

                  <div className={styles.cardBody}>
                    <p className={styles.price}>₦{property.price.toLocaleString()}</p>
                    <Link href={`/properties/${property.id}`} className={styles.cardTitle}>
                      {property.title}
                    </Link>
                    <p className={styles.location}>📍 {property.location}</p>

                    <div className={styles.cardFooter}>
                      <Link href={`/properties/${property.id}`} className={styles.viewLink}>
                        View details
                      </Link>
                      <form action={removeSaved}>
                        <button type="submit" className={styles.removeBtn}>
                          Remove
                        </button>
                      </form>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}