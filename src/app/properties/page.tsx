import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import PropertiesClient from "./PropertyClient";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export default async function PropertiesPage() {
  const properties = await prisma.property.findMany({
    orderBy: [
      { isPremium: "desc" },
      { createdAt: "desc" },
    ],
  });
const session = await auth.api.getSession({ headers: await headers() });
const savedRows = session?.user
  ? await prisma.savedProperty.findMany({
      where: { userId: session.user.id },
      select: { propertyId: true },
    })
  : [];
const initialSavedIds = savedRows.map((row) => row.propertyId);
  return (
    <Suspense
      fallback={
        <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
          Loading properties...
        </div>
      }
    >
      <PropertiesClient initialProperties={properties} initialSavedIds={initialSavedIds} />
    </Suspense>
  );
}