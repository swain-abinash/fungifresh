import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import {
  ApiError,
  handleApiError,
  parsePagination,
  sanitizeText,
} from "@/lib/api-utils";
import { getCompanySettings } from "@/lib/queries";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createEnquirySchema } from "@/lib/validators";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const status = searchParams.get("status")?.toUpperCase();

    const where =
      status &&
      ["NEW", "CONTACTED", "QUOTED", "CONVERTED", "CLOSED"].includes(status)
        ? { status: status as "NEW" | "CONTACTED" | "QUOTED" | "CONVERTED" | "CLOSED" }
        : {};

    const [enquiries, total] = await Promise.all([
      prisma.enquiry.findMany({
        where,
        include: { product: true, customer: true },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.enquiry.count({ where }),
    ]);

    return NextResponse.json({
      enquiries: enquiries.map((e) => ({
        ...e,
        quantityKg: e.quantityKg ? Number(e.quantityKg) : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      throw new ApiError(
        `Too many enquiries submitted. Please wait ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const data = createEnquirySchema.parse(body);

    const settings = await getCompanySettings();
    let productName = data.requestedProductName || "Fresh Farm Produce";
    let unitPrice: number | undefined;

    if (data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: data.productId },
      });
      if (product) {
        productName = product.name;
        unitPrice = Number(product.pricePerKg);
      }
    }

    const whatsappUrl = buildWhatsAppUrl({
      productName,
      quantityKg: data.quantityKg ?? 1,
      expectedDelivery: data.expectedDelivery ?? undefined,
      unitPrice,
      customerName: data.name,
      notes: data.message ?? undefined,
      whatsappNumber: settings.whatsappNumber,
    });

    const cleanPhone = sanitizeText(data.phone);
    const customer = await prisma.customer.upsert({
      where: { phone: cleanPhone },
      update: {
        name: sanitizeText(data.name),
        ...(data.email ? { email: data.email } : {}),
      },
      create: {
        name: sanitizeText(data.name),
        phone: cleanPhone,
        email: data.email || null,
        customerType:
          data.enquiryType === "WHOLESALE" || data.enquiryType === "BULK_ORDER"
            ? "WHOLESALE"
            : "RETAIL",
      },
    });

    const enquiry = await prisma.enquiry.create({
      data: {
        customerId: customer.id,
        productId: data.productId ?? null,
        name: sanitizeText(data.name),
        phone: cleanPhone,
        email: data.email || null,
        enquiryType: data.enquiryType,
        requestedProductName: sanitizeText(productName),
        quantityKg: data.quantityKg ?? null,
        expectedDelivery: data.expectedDelivery
          ? sanitizeText(data.expectedDelivery)
          : null,
        message: data.message ? sanitizeText(data.message) : null,
        whatsappUrl,
        status: "NEW",
      },
    });

    return NextResponse.json(
      {
        enquiry: {
          ...enquiry,
          quantityKg: enquiry.quantityKg ? Number(enquiry.quantityKg) : null,
        },
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
