"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";

export async function becomeAgent(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const agencyName = (formData.get("agencyName") as string)?.trim();
  const rawPhone = (formData.get("phone") as string)?.replace(/\D/g, "");

  if (!agencyName || !rawPhone || rawPhone.length < 10) {
    throw new Error("Please provide a valid agency/display name and phone number.");
  }

  let imageToSave: string | undefined;

  if (!user.image) {
    const uploadedUrl = (formData.get("image") as string | null)?.trim() || "";
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const expectedPrefix = `https://res.cloudinary.com/${cloudName}/`;

    if (!uploadedUrl || !cloudName || !uploadedUrl.startsWith(expectedPrefix)) {
      throw new Error("Please upload a profile photo to become an agent.");
    }

    imageToSave = uploadedUrl;
  }

  const normalizedPhone = rawPhone.startsWith("0")
    ? `234${rawPhone.slice(1)}`
    : rawPhone;

  if (imageToSave) {
    await prisma.user.update({
      where: { id: user.id },
      data: { image: imageToSave },
    });
  }

  await prisma.agentApplication.upsert({
    where: { userId: user.id },
    update: { agencyName, phone: normalizedPhone, status: "PENDING" },
    create: {
      userId: user.id,
      agencyName,
      phone: normalizedPhone,
    },
  });

  revalidatePath("/become-agent");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  redirect("/become-agent");
}
