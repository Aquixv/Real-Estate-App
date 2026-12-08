import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { becomeAgent } from "./actions";
import styles from "../auth.module.css";
import {prisma} from "@/lib/prisma"

export default async function BecomeAgentPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const isAgent = session.user.role === "AGENT" || session.user.role === "ADMIN";
  //filler
  if (isAgent) {
    return (
      <main className={styles.pageWrapper}>
        <div className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>You&apos;re an Agent</h1>
            <p className={styles.subtitle}>
              Your account ({session.user.name}) is active with the{" "}
              <strong>{session.user.role}</strong> role.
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
      </main>
    );
  }
const existingApp = await prisma.agentApplication.findUnique({
  where: { userId: session.user.id },
});

if (existingApp?.status === "PENDING") {
  return (
    <main className={styles.pageWrapper}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Application Pending</h1>
          <p className={styles.subtitle}>
            Your request for <strong>{existingApp.agencyName}</strong> is under review by an admin.
          </p>
        </div>
        <Link href="/dashboard" className={styles.submitBtn} style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
  return (
    <main className={styles.pageWrapper}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Become an Agent</h1>
          <p className={styles.subtitle}>
            Upgrade your account to publish properties and receive direct WhatsApp &amp; call leads.
          </p>
        </div>

        <form action={becomeAgent} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="agencyName">Agent or Agency Name</label>
            <input
              id="agencyName"
              name="agencyName"
              type="text"
              required
              defaultValue={session.user.name}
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
            Activate Agent Account
          </button>
        </form>
      </div>
    </main>
  );
}