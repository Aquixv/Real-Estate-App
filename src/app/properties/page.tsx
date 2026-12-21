import { connection } from "next/server";
import { Suspense } from "react";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import PropertiesClient from "./PropertyClient";

async function PropertiesContent() {
  await connection()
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
    <PropertiesClient
      initialProperties={properties}
      initialSavedIds={initialSavedIds}
    />
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
          Loading properties...
        </div>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
