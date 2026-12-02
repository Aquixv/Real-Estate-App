"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function becomeAgent(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const agencyName = (formData.get("agencyName") as string)?.trim();
  const rawPhone = (formData.get("phone") as string)?.replace(/\D/g, "");

  if (!agencyName || !rawPhone || rawPhone.length < 10) {
    throw new Error("Please provide a valid agency/display name and phone number.");
  }

  // Normalize Nigerian numbers (e.g. 08012345678 -> 2348012345678)
  const normalizedPhone = rawPhone.startsWith("0")
    ? `234${rawPhone.slice(1)}`
    : rawPhone;

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: agencyName,
      phone: normalizedPhone,
      role: "AGENT",
    },
  });

  revalidatePath("/", "layout");
  redirect("/become-agent");
}