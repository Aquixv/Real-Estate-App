import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deleteProperty, savePhoneNumber } from "./actions";
import styles from "./dashboard.module.css";
import ConfirmDeleteButton from "@/components/DeleteButton";
import PropertyCardMedia from "@/components/PropertyCardMedia";
import { getCurrentUser } from "@/lib/current-user";
import SavedPropertiesSection from "./SavedPropertiesSection";
import ProfileAvatarForm from "./ProfileAvatarForm";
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

async function DashboardContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const isAgent = user.role === "AGENT" || user.role === "ADMIN";

  const [savedRows, myListings] = await Promise.all([
    prisma.savedProperty.findMany({
      where: { userId: user.id },
      include: { property: true },
      orderBy: { createdAt: "desc" },
    }),
    isAgent
      ? prisma.property.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  return (
    <>
      <header className={styles.header}>
  <div className={styles.profileIdentity}>
    <ProfileAvatarForm initialImage={user.image} name={user.name} />
    <div>
      <span className={styles.roleBadge}>{user.role}</span>
      <h1 className={styles.title}>Welcome, {user.name}</h1>
      <p className={styles.subtitle}>{user.email}</p>
    </div>
  </div>

  <div className={styles.headerActions}>
    {user.role === "ADMIN" && (
      <Link href="/admin" className={styles.secondaryBtn} style={{ marginTop: 0 }}>
        Admin Panel
      </Link>
    )}
    {isAgent ? (
      <Link href="/dashboard/new" className={styles.primaryBtn}>
        Post a Property
      </Link>
    ) : (
      <Link href="/become-agent" className={styles.primaryBtn}>
        Become an Agent
      </Link>
    )}
  </div>
</header>


      {isAgent && (
        <section className={styles.section} style={{ marginBottom: "4rem" }}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>My Listings</h2>
            <Link href="/dashboard/new" className={styles.link}>
              Add new
            </Link>
          </div>

          {myListings.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>You haven&apos;t posted any properties yet</h3>
              <p>
                Publish your first listing to start receiving direct WhatsApp &amp; call leads.
              </p>
              <Link href="/dashboard/new" className={styles.secondaryBtn}>
                Post a Property
              </Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {myListings.map((property) => {
                const handleDelete = async () => {
                  "use server";
                  await deleteProperty(property.id);
                };

                return (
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
                    />

                    <div className={styles.cardBody}>
                      <p className={styles.price}>₦{property.price.toLocaleString()}</p>
                      <Link href={`/properties/${property.id}`} className={styles.cardTitle}>
                        {property.title}
                      </Link>
                      <p className={styles.location}>
                        <LocationIcon /> {property.location}
                      </p>

                      <div className={styles.cardFooter}>
                        <Link href={`/properties/${property.id}`} className={styles.viewLink}>
                          View live
                        </Link>
                        <form action={handleDelete}>
                          <ConfirmDeleteButton className={styles.removeBtn} label="Delete" />
                        </form>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <SavedPropertiesSection
        initialProperties={savedRows.map((row) => row.property)}
      />

      {isAgent && !user.phone && (
        <section className={styles.section} style={{ marginTop: "3rem" }}>
          <div className={styles.formCard} style={{ borderColor: "var(--accent)" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "0.35rem" }}>
              Finish your seller setup
            </h3>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                marginBottom: "1rem",
              }}
            >
              Your account doesn&apos;t have a contact number yet. Add a WhatsApp /
              phone number so buyers can reach you on listings you post.
            </p>

            <form
              action={savePhoneNumber}
              style={{
                display: "flex",
                gap: "0.75rem",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <div className={styles.field} style={{ flex: "1 1 220px" }}>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="e.g. 08012345678"
                />
              </div>
              <button type="submit" className={styles.primaryBtn}>
                Save Number
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className={styles.pageWrapper}>
      <Suspense
        fallback={
          <div className={styles.emptyState}>
            <p>Loading dashboard...</p>
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}
