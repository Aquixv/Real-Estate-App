"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
export async function createProperty(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  // const user = await prisma.user.findUnique({
  //   where: { id:user.id },
  // });

  if (!user || (user.role !== "AGENT" && user.role !== "ADMIN")) {
    redirect("/become-agent");
  }

  const type = formData.get("type") as string;
  const isLand = type === "Land";

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const price = Number(formData.get("price"));
  const category = formData.get("category") as string;
  const state = formData.get("state") as string;
  const area = (formData.get("area") as string)?.trim();
 const image = (formData.get("image") as string)?.trim() || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=60";;
if (!image) {
  throw new Error("Please upload a property photo.");
}

  if (!title || !description || !price || !area) {
    throw new Error("Please fill in all required fields.");
  }
  const MAX_INT32_PRICE = 2_000_000_000;

if (!Number.isInteger(price) || price <= 0 || price > MAX_INT32_PRICE) {
  throw new Error(
    `Price must be a whole number between ₦1 and ₦${MAX_INT32_PRICE.toLocaleString()}.`
  );
}
  await prisma.property.create({
    data: {
      title,
      description,
      price,
      category,
      type,
      state,
      location: `${area}, ${state}`,
      beds: isLand ? 0 : Number(formData.get("beds") || 0),
      baths: isLand ? 0 : Number(formData.get("baths") || 0),
      toilets: isLand ? 0 : Number(formData.get("toilets") || 0),
      parking: isLand ? 0 : Number(formData.get("parking") || 0),
      furnishing: isLand ? "Unfurnished" : (formData.get("furnishing") as string) || "Unfurnished",
      serviced: !isLand && formData.get("serviced") === "on",
      powerSupply: isLand ? null : ((formData.get("powerSupply") as string) || null),
      plotSize: isLand ? ((formData.get("plotSize") as string)?.trim() || null) : null,
      image,
      agentName: user.name,
      agentPhone: user.phone || "2348000000000",
      userId: user.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function deleteProperty(propertyId: string) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
  });

  if (!property) return;

  const isOwner = property.userId === user?.id;
  const isAdmin = user?.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw new Error("Unauthorized");
  }

  await prisma.property.delete({
    where: { id: propertyId },
  });

  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/dashboard");
}

export async function savePhoneNumber(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const rawPhone = (formData.get("phone") as string)?.replace(/\D/g, "");
  if (!rawPhone || rawPhone.length < 10) {
    throw new Error("Please enter a valid phone number.");
  }

  const normalizedPhone = rawPhone.startsWith("0")
    ? `234${rawPhone.slice(1)}`
    : rawPhone;

  await prisma.user.update({
    where: { id: user.id },
    data: { phone: normalizedPhone },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/new");
}
export async function updateProfileImage(imageUrl: string | null) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  if (imageUrl !== null) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const expectedPrefix = `https://res.cloudinary.com/${cloudName}/`;
    if (!cloudName || !imageUrl.startsWith(expectedPrefix)) {
      throw new Error("Invalid profile image URL.");
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { image: imageUrl },
  });

  revalidatePath("/dashboard");
  revalidatePath("/agent");
}
