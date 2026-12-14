import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError, parsePagination, sanitizeText } from "@/lib/api-utils";

const customerSchema = z.object({
  name: z.string().min(2).max(140),
  phone: z.string().min(7).max(30),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  customerType: z.enum(["RETAIL", "WHOLESALE"]).default("RETAIL"),
  notes: z.string().max(1000).optional(),
});

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const search = searchParams.get("search")?.trim();

    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { phone: { contains: search } },
            { email: { contains: search } },
          ],
        }
      : {};

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          orders: {
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              status: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return NextResponse.json({
      customers: customers.map((c) => ({
        ...c,
        orderCount: c.orders.length,
        totalSpent: c.orders
          .filter((o) => o.status !== "CANCELLED")
          .reduce((sum, o) => sum + Number(o.totalAmount), 0),
        orders: c.orders.map((o) => ({
          ...o,
          totalAmount: Number(o.totalAmount),
        })),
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
    await requireAdminApiSession();
    const body = await request.json();
    const data = customerSchema.parse(body);

    const customer = await prisma.customer.create({
      data: {
        name: sanitizeText(data.name),
        phone: sanitizeText(data.phone),
        email: data.email || null,
        address: data.address ? sanitizeText(data.address) : null,
        city: data.city ? sanitizeText(data.city) : null,
        customerType: data.customerType,
        notes: data.notes ? sanitizeText(data.notes) : null,
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
