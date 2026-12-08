"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function submitReport(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });

  const propertyId = formData.get("propertyId") as string;
  const reason = formData.get("reason") as string;
  const details = (formData.get("details") as string)?.trim() || null;

  if (!propertyId || !reason) {
    return { ok: false, error: "Please select a reason." };
  }

  await prisma.report.create({
    data: {
      propertyId,
      reason,
      details,
      userId: session?.user?.id || null,
    },
  });

  revalidatePath("/admin");
  return { ok: true };
}