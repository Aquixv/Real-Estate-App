import Link from "next/link";
import styles from "./not-found.module.css";

export default function GlobalNotFound() {
  return (
    <main className={styles.wrapper}>
      <div className={styles.container}>
        <span className={styles.code}>404</span>
        <h1 className={styles.title}>Page Not Found</h1>
        <p className={styles.message}>
          The page you&apos;re looking for doesn&apos;t exist.
        </p>

        <div className={styles.actions}>
          <Link href="/" className={styles.primaryBtn}>
            Return to Home
          </Link>
          <Link href="/properties" className={styles.secondaryBtn}>
            Browse All Listings
          </Link>
        </div>
      </div>
    </main>
  );
}