import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { becomeAgent } from "./actions";
import styles from "../auth.module.css";
import { getCurrentUser } from "@/lib/current-user";
import AvatarField from "./AvatarField";

async function BecomeAgentContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const isAgent = user.role === "AGENT" || user.role === "ADMIN";

  if (isAgent) {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>You&apos;re an Agent</h1>
          <p className={styles.subtitle}>
            Your account ({user.name}) is active with the{" "}
            <strong>{user.role}</strong> role.
          </p>
        </div>
        <Link
          href="/properties"
          className={styles.submitBtn}
          style={{ display: "block", textAlign: "center", textDecoration: "none" }}
        >
          Browse Properties
        </Link>
      </div>
    );
  }

  const existingApp = await prisma.agentApplication.findUnique({
    where: { userId: user.id },
  });

  if (existingApp?.status === "PENDING") {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Application Pending</h1>
          <p className={styles.subtitle}>
            Your request for <strong>{existingApp.agencyName}</strong> is under review by an admin.
          </p>
        </div>
        <Link
          href="/dashboard"
          className={styles.submitBtn}
          style={{ display: "block", textAlign: "center", textDecoration: "none" }}
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.title}>Become an Agent</h1>
        <p className={styles.subtitle}>
          Upgrade your account to publish properties and receive direct WhatsApp &amp; call leads.
        </p>
      </div>

      <form action={becomeAgent} className={styles.form}>
        <div className={styles.field}>
{!user.image && (
  <div className={styles.field}>
    <AvatarField name={user.name} inputName="image" />
  </div>
)}


          <label htmlFor="agencyName">Agent or Agency Name</label>
          <input
            id="agencyName"
            name="agencyName"
            type="text"
            required
            defaultValue={user.name}
            placeholder="e.g. Prime Crest Realty"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="phone">WhatsApp / Phone Number</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="e.g. 08012345678"
          />
        </div>

        <button type="submit" className={styles.submitBtn}>
           Submit Request
        </button>
      </form>
    </div>
  );
}

export default function BecomeAgentPage() {
  return (
    <main className={styles.pageWrapper}>
      <Suspense
        fallback={
          <div className={styles.card}>
            <p className={styles.subtitle}>Loading account status...</p>
          </div>
        }
      >
        <BecomeAgentContent />
      </Suspense>
    </main>
  );
}