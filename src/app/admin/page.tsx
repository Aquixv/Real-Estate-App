import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  approveApplication,
  rejectApplication,
  dismissReport,
  deleteReportedProperty,
  updateUserRole,
} from "./actions";
import styles from "../dashboard/dashboard.module.css";
import CustomSelect from "@/components/CustomSelect";
import ConfirmDeleteButton from "@/components/DeleteButton";
import { getCurrentUser } from "@/lib/current-user";
const ROLE_OPTIONS = [
  { label: "USER", value: "USER" },
  { label: "AGENT", value: "AGENT" },
  { label: "ADMIN", value: "ADMIN" },
];

async function AdminModerationContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [applications, reports, users] = await Promise.all([
    prisma.agentApplication.findMany({
      where: { status: "PENDING" },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.report.findMany({
      where: { status: "PENDING" },
      include: { property: true, user: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      {/* 1. Pending Agent Applications */}
      <section className={styles.section} style={{ marginBottom: "3.5rem" }}>
        <h2 className={styles.sectionTitle} style={{ marginBottom: "1rem" }}>
          Pending Agent Applications ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No pending agent applications.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {applications.map((app) => (
              <div
                key={app.id}
                className={styles.card}
                style={{
                  padding: "1.25rem",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong style={{ color: "var(--text-primary)" }}>{app.agencyName}</strong>
                  <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                    {app.user.email} · WhatsApp: +{app.phone}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <form action={approveApplication.bind(null, app.id)}>
                    <button
                      type="submit"
                      className={styles.primaryBtn}
                      style={{ padding: "0.5rem 1rem" }}
                    >
                      Approve
                    </button>
                  </form>
                  <form action={rejectApplication.bind(null, app.id)}>
                    <button type="submit" className={styles.removeBtn}>
                      Reject
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Open Property Reports */}
      <section className={styles.section} style={{ marginBottom: "3.5rem" }}>
        <h2 className={styles.sectionTitle} style={{ marginBottom: "1rem" }}>
          Reported Properties ({reports.length})
        </h2>

        {reports.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No open property reports.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {reports.map((report) => (
              <div
                key={report.id}
                className={styles.card}
                style={{ padding: "1.25rem", gap: "0.75rem" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                  }}
                >
                  <Link href={`/properties/${report.propertyId}`} className={styles.cardTitle}>
                    {report.property.title}
                  </Link>
                  <span className={styles.roleBadge} style={{ marginBottom: 0 }}>
                    {report.reason}
                  </span>
                </div>
                {report.details && (
                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    &ldquo;{report.details}&rdquo;
                  </p>
                )}
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  Reported by: {report.user?.email || "Guest"} · Agent: {report.property.agentName}
                </p>
                <div style={{ display: "flex", gap: "1rem", marginTop: "0.25rem" }}>
                  <form action={dismissReport.bind(null, report.id)}>
                    <button
                      type="submit"
                      className={styles.secondaryBtn}
                      style={{ marginTop: 0, padding: "0.45rem 1rem" }}
                    >
                      Dismiss
                    </button>
                  </form>
                  <form action={deleteReportedProperty.bind(null, report.propertyId)}>
                    <ConfirmDeleteButton className={styles.dangerBtn} label="Delete Property"/>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. User Management */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle} style={{ marginBottom: "1rem" }}>
          All Users ({users.length})
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {users.map((u) => (
            <div
              key={u.id}
              className={styles.card}
              style={{
                padding: "1rem 1.25rem",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                flexWrap: "wrap",
              }}
            >
              <div>
                <strong style={{ color: "var(--text-primary)" }}>{u.name}</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  {u.email}
                </p>
              </div>

              <form
                action={updateUserRole}
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <input type="hidden" name="userId" value={u.id} />
                <CustomSelect
                  name="role"
                  defaultValue={u.role}
                  options={ROLE_OPTIONS}
                  align="right"
                />
                <button
                  type="submit"
                  className={styles.primaryBtn}
                  style={{ padding: "0.45rem 0.9rem", fontSize: "0.82rem" }}
                >
                  Save
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div>
          <span className={styles.roleBadge}>ADMIN PANEL</span>
          <h1 className={styles.title}>Platform Moderation</h1>
          <p className={styles.subtitle}>
            Review agent applications, handle property reports, and manage user roles.
          </p>
        </div>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          Back to Dashboard
        </Link>
      </header>

      <Suspense
        fallback={
          <div className={styles.emptyState}>
            <p>Loading moderation data...</p>
          </div>
        }
      >
        <AdminModerationContent />
      </Suspense>
    </main>
  );
}