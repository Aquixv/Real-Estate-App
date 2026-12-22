import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import styles from "./agent.module.css";

// export const dynamic = "force-dynamic";

const AGENT_AVATARS = [
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1581382575275-97901c2635b7?w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1778174903051-0b15d54bb451?w=600&auto=format&fit=crop"
];

interface AgentDirectoryItem {
  key: string;
  name: string;
  phone: string | null;
  image: string | null;
  listingCount: number;
}
const [registeredAgents, adminUsers, properties] = await Promise.all([
  prisma.user.findMany({
    where: { role: "AGENT" },
    select: { id: true, name: true, phone: true, image: true },
    orderBy: { createdAt: "desc" },
  }),
  prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  }),
  prisma.property.findMany({
    select: { agentName: true, agentPhone: true, userId: true },
  }),
]);

const adminIds = new Set(adminUsers.map((u) => u.id));

export default async function AgentsPage() {
  const [registeredAgents, properties] = await Promise.all([
    prisma.user.findMany({
      where: { role: "AGENT" },
      select: { id: true, name: true, phone: true, image: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.property.findMany({
      select: { agentName: true, agentPhone: true, userId:true },
    }),
  ]);

  const agentsMap = new Map<string, AgentDirectoryItem>();

  for (const agent of registeredAgents) {
    const key = agent.name.trim().toLowerCase();
    agentsMap.set(key, {
      key: agent.id,
      name: agent.name,
      phone: agent.phone ?? null,
      image: agent.image ?? null,
      listingCount: 0,
    });
  }

  
  for (const prop of properties) {
    if (prop.userId && adminIds.has(prop.userId)) continue;
    const key = prop.agentName.trim().toLowerCase();
    const existing = agentsMap.get(key);

    if (existing) {
      existing.listingCount += 1;
      if (!existing.phone && prop.agentPhone) {
        existing.phone = prop.agentPhone;
      }
    } else {
      agentsMap.set(key, {
        key: `agency-${key}`,
        name: prop.agentName,
        phone: prop.agentPhone || null,
        image: null,
        listingCount: 1,
      });
    }
  }

  const agents = Array.from(agentsMap.values()).sort(
    (a, b) => b.listingCount - a.listingCount || a.name.localeCompare(b.name)
  );

  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Real Estate Agents</h1>
          <p className={styles.subtitle}>
            Browse agents and agencies with active listings and jump straight to their properties.
          </p>
        </div>
        <Link href="/become-agent" className={styles.ctaLink}>
          Become an Agent
        </Link>
      </header>

      {agents.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>No agents listed yet</h3>
          <p>Check back soon or apply to list your own properties.</p>
          <Link href="/become-agent" className={styles.primaryBtn}>
            Apply as an Agent
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {agents.map((agent, index) => {
            const avatar =
              agent.image ?? AGENT_AVATARS[index % AGENT_AVATARS.length];
            const listingLabel =
              agent.listingCount === 1
                ? "1 active listing"
                : `${agent.listingCount} active listings`;

            return (
              <article key={agent.key} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={avatar}
                    alt={agent.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={styles.avatar}
                  />
                </div>

                <div className={styles.cardBody}>
                  <h2 className={styles.agentName}>{agent.name}</h2>
                  <p className={styles.listingCount}>{listingLabel}</p>
                  {agent.phone && (
                    <p className={styles.phone}>
                      +{agent.phone.replace(/^\+/, "")}
                    </p>
                  )}

                  <Link
                    href={`/properties?agent=${encodeURIComponent(agent.name)}`}
                    className={styles.viewBtn}
                  >
                    View all properties
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
