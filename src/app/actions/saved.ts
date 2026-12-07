"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleSaveProperty(propertyId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { saved: false, requiresAuth: true };
  }

  const key = {
    userId: session.user.id,
    propertyId,
  };

  const existing = await prisma.savedProperty.findUnique({
    where: { userId_propertyId: key },
  });

  if (existing) {
    await prisma.savedProperty.delete({
      where: { userId_propertyId: key },
    });
    revalidatePath("/dashboard");
    revalidatePath(`/properties/${propertyId}`);
    return { saved: false, requiresAuth: false };
  }

  await prisma.savedProperty.create({ data: key });
  revalidatePath("/dashboard");
  revalidatePath(`/properties/${propertyId}`);
  return { saved: true, requiresAuth: false };
}