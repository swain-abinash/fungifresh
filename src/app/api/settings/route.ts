import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError, sanitizeText } from "@/lib/api-utils";
import { getCompanySettings } from "@/lib/queries";
import { updateSettingsSchema } from "@/lib/validators";

export async function GET() {
  try {
    const settings = await getCompanySettings();
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdminApiSession();
    const body = await request.json();
    const data = updateSettingsSchema.parse(body);

    const settings = await prisma.companySetting.upsert({
      where: { id: "default" },
      update: {
        companyName: sanitizeText(data.companyName),
        tagline: sanitizeText(data.tagline),
        email: data.email.trim().toLowerCase(),
        phone: sanitizeText(data.phone),
        whatsappNumber: data.whatsappNumber.replace(/[^\d]/g, ""),
        address: sanitizeText(data.address),
        cityState: sanitizeText(data.cityState),
        businessHours: sanitizeText(data.businessHours),
        announcementText: sanitizeText(data.announcementText),
        announcementActive: data.announcementActive,
      },
      create: {
        id: "default",
        companyName: sanitizeText(data.companyName),
        tagline: sanitizeText(data.tagline),
        email: data.email.trim().toLowerCase(),
        phone: sanitizeText(data.phone),
        whatsappNumber: data.whatsappNumber.replace(/[^\d]/g, ""),
        address: sanitizeText(data.address),
        cityState: sanitizeText(data.cityState),
        businessHours: sanitizeText(data.businessHours),
        announcementText: sanitizeText(data.announcementText),
        announcementActive: data.announcementActive,
      },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}
