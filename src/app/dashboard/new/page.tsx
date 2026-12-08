import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { createProperty } from "../actions";
import styles from "../dashboard.module.css";

const STATES = ["Lagos", "Abuja", "Rivers", "Oyo", "Ogun", "Enugu"];

export default async function NewPropertyPage() {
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
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div>
          <span className={styles.roleBadge}>NEW LISTING</span>
          <h1 className={styles.title}>Post a Property</h1>
          <p className={styles.subtitle}>
            Your listing will go live immediately under {session.user.name}.
          </p>
        </div>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          ← Back to Dashboard
        </Link>
      </header>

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
            <label htmlFor="category">Category *</label>
            <select id="category" name="category" required>
              <option value="For Sale">For Sale</option>
              <option value="For Rent">For Rent</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="type">Property Type *</label>
            <select id="type" name="type" required>
              <option value="Flat / Apartment">Flat / Apartment</option>
              <option value="House">House</option>
              <option value="Land">Land</option>
              <option value="Commercial">Commercial</option>
            </select>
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
            <label htmlFor="state">State *</label>
            <select id="state" name="state" required>
              {STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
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
            <label htmlFor="furnishing">Furnishing</label>
            <select id="furnishing" name="furnishing" defaultValue="Unfurnished">
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Furnished">Furnished</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="powerSupply">Power Supply</label>
            <select id="powerSupply" name="powerSupply" defaultValue="Prepaid Meter">
              <option value="24/7 Estate Power">24/7 Estate Power</option>
              <option value="Band A Grid">Band A Grid</option>
              <option value="Solar + Inverter">Solar + Inverter</option>
              <option value="Prepaid Meter">Prepaid Meter</option>
            </select>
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
    </main>
  );
}