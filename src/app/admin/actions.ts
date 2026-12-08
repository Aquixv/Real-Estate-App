"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin access required.");
  }
  return session.user;
}

export async function dismissReport(reportId: string) {
  await requireAdmin();
  await prisma.report.update({
    where: { id: reportId },
    data: { status: "DISMISSED" },
  });
  revalidatePath("/admin");
}

export async function deleteReportedProperty(propertyId: string) {
  await requireAdmin();
  // Cascades and deletes associated reports automatically
  await prisma.property.delete({ where: { id: propertyId } });
  revalidatePath("/admin");
  revalidatePath("/properties");
  revalidatePath("/");
}

export async function approveApplication(applicationId: string) {
  await requireAdmin();
  const app = await prisma.agentApplication.findUnique({
    where: { id: applicationId },
  });
  if (!app) return;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: app.userId },
      data: { role: "AGENT", name: app.agencyName, phone: app.phone },
    }),
    prisma.agentApplication.update({
      where: { id: applicationId },
      data: { status: "APPROVED" },
    }),
  ]);

  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function rejectApplication(applicationId: string) {
  await requireAdmin();
  await prisma.agentApplication.update({
    where: { id: applicationId },
    data: { status: "REJECTED" },
  });
  revalidatePath("/admin");
}

export async function updateUserRole(formData: FormData) {
  const admin = await requireAdmin();
  const userId = formData.get("userId") as string;
  const role = formData.get("role") as string;

  if (!["USER", "AGENT", "ADMIN"].includes(role)) return;
  if (userId === admin.id && role !== "ADMIN") {
    throw new Error("You cannot demote yourself.");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/admin");
}