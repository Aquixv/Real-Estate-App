import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { createProperty } from "../actions";
import styles from "../dashboard.module.css";
import CustomSelect from "@/components/CustomSelect";

const STATES = ["Lagos", "Abuja", "Rivers", "Oyo", "Ogun", "Enugu"];

async function NewPropertyForm() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  if (session.user.role !== "AGENT" && session.user.role !== "ADMIN") {
    redirect("/become-agent");
  }

  return (
    <>
      <p className={styles.subtitle} style={{ marginBottom: "1.5rem" }}>
        Your listing will go live immediately under {session.user.name}.
      </p>

      <form action={createProperty} className={styles.formCard}>
        <div className={styles.formGrid}>
          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="title">Listing Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g. 4-Bedroom Detached Duplex in Lekki Phase 1"
            />
          </div>

          <div className={styles.field}>
            <label>Category *</label>
            <CustomSelect
              name="category"
              variant="form"
              defaultValue="For Sale"
              options={["For Sale", "For Rent"]}
            />
          </div>

          <div className={styles.field}>
            <label>Property Type *</label>
            <CustomSelect
              name="type"
              variant="form"
              defaultValue="Flat / Apartment"
              options={["Flat / Apartment", "House", "Land", "Commercial"]}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="price">Price (₦ Naira) *</label>
            <input
              id="price"
              name="price"
              type="number"
              min="100000"
              required
              placeholder="e.g. 85000000"
            />
          </div>

          <div className={styles.field}>
            <label>State *</label>
            <CustomSelect
              name="state"
              variant="form"
              defaultValue={STATES[0]}
              options={STATES}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="area">Neighborhood / Area *</label>
            <input
              id="area"
              name="area"
              type="text"
              required
              placeholder="e.g. Lekki Phase 1, Wuse II"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="plotSize">Plot Size (For Land only)</label>
            <input
              id="plotSize"
              name="plotSize"
              type="text"
              placeholder="e.g. 600 sqm"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="beds">Bedrooms</label>
            <input id="beds" name="beds" type="number" min="0" defaultValue="0" />
          </div>

          <div className={styles.field}>
            <label htmlFor="baths">Bathrooms</label>
            <input id="baths" name="baths" type="number" min="0" defaultValue="0" />
          </div>

          <div className={styles.field}>
            <label htmlFor="toilets">Toilets</label>
            <input id="toilets" name="toilets" type="number" min="0" defaultValue="0" />
          </div>

          <div className={styles.field}>
            <label htmlFor="parking">Parking Spaces</label>
            <input id="parking" name="parking" type="number" min="0" defaultValue="0" />
          </div>

          <div className={styles.field}>
            <label>Furnishing</label>
            <CustomSelect
              name="furnishing"
              variant="form"
              defaultValue="Unfurnished"
              options={["Unfurnished", "Semi-Furnished", "Furnished"]}
            />
          </div>

          <div className={styles.field}>
            <label>Power Supply</label>
            <CustomSelect
              name="powerSupply"
              variant="form"
              defaultValue="Prepaid Meter"
              options={[
                "24/7 Estate Power",
                "Band A Grid",
                "Solar + Inverter",
                "Prepaid Meter",
              ]}
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="image">Image URL (Unsplash)</label>
            <input
              id="image"
              name="image"
              type="url"
              placeholder="https://images.unsplash.com/photo-..."
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              rows={4}
              required
              placeholder="Describe the property, estate amenities, road network, and title documents..."
            />
          </div>

          <label className={styles.checkboxRow}>
            <input type="checkbox" name="serviced" />
            <span>This is a serviced property</span>
          </label>
        </div>

        <button type="submit" className={styles.primaryBtn} style={{ marginTop: "1.5rem" }}>
          Publish Property
        </button>
      </form>
    </>
  );
}

export default function NewPropertyPage() {
  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div>
          <span className={styles.roleBadge}>NEW LISTING</span>
          <h1 className={styles.title}>Post a Property</h1>
        </div>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          Back to Dashboard
        </Link>
      </header>

      <Suspense
        fallback={
          <div className={styles.emptyState}>
            <p>Loading listing form...</p>
          </div>
        }
      >
        <NewPropertyForm />
      </Suspense>
    </main>
  );
}