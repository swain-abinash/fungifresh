import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import {
  ApiError,
  handleApiError,
  parsePagination,
  sanitizeText,
} from "@/lib/api-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createContactSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.contactMessage.count(),
    ]);

    return NextResponse.json({
      messages,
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
    const rate = checkRateLimit(`contact:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      throw new ApiError(
        `Too many messages sent. Please try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const data = createContactSchema.parse(body);

    const message = await prisma.contactMessage.create({
      data: {
        name: sanitizeText(data.name),
        email: data.email.trim().toLowerCase(),
        phone: data.phone ? sanitizeText(data.phone) : null,
        subject: sanitizeText(data.subject),
        message: sanitizeText(data.message),
      },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
