import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import {
  ApiError,
  handleApiError,
  parsePagination,
  sanitizeText,
} from "@/lib/api-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createOrderSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const status = searchParams.get("status")?.toUpperCase();
    const search = searchParams.get("search")?.trim();

    const where: Prisma.OrderWhereInput = {};
    if (
      status &&
      [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "DISPATCHED",
        "DELIVERED",
        "CANCELLED",
      ].includes(status)
    ) {
      where.status = status as Prisma.EnumOrderStatusFilter<"Order">;
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customer: { name: { contains: search } } },
        { customer: { phone: { contains: search } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: true,
          items: { include: { product: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        totalAmount: Number(o.totalAmount),
        items: o.items.map((item) => ({
          ...item,
          unitPriceSnapshot: Number(item.unitPriceSnapshot),
          quantityKg: Number(item.quantityKg),
          lineTotal: Number(item.lineTotal),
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
    const ip = getClientIp(request);
    const rate = checkRateLimit(`order:${ip}`, 12, 60_000);
    if (!rate.allowed) {
      throw new ApiError(
        `Too many order submissions. Please try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const data = createOrderSchema.parse(body);

    const createdOrder = await prisma.$transaction(async (tx) => {
      // Upsert customer by phone
      const cleanPhone = sanitizeText(data.customerPhone);
      const customer = await tx.customer.upsert({
        where: { phone: cleanPhone },
        update: {
          name: sanitizeText(data.customerName),
          ...(data.customerEmail ? { email: data.customerEmail } : {}),
          ...(data.deliveryAddress
            ? { address: sanitizeText(data.deliveryAddress) }
            : {}),
          ...(data.city ? { city: sanitizeText(data.city) } : {}),
        },
        create: {
          name: sanitizeText(data.customerName),
          phone: cleanPhone,
          email: data.customerEmail || null,
          address: data.deliveryAddress
            ? sanitizeText(data.deliveryAddress)
            : null,
          city: data.city ? sanitizeText(data.city) : null,
          customerType: data.customerType,
        },
      });

      let subtotal = 0;
      const orderItemsData: {
        productId: string;
        productNameSnapshot: string;
        unitPriceSnapshot: number;
        quantityKg: number;
        lineTotal: number;
      }[] = [];

      for (const reqItem of data.items) {
        const product = await tx.product.findUnique({
          where: { id: reqItem.productId },
          include: { inventory: true },
        });

        if (!product) {
          throw new ApiError(`Product not found: ${reqItem.productId}`, 404);
        }
        if (!product.isAvailable) {
          throw new ApiError(
            `${product.name} is currently unavailable.`,
            400
          );
        }

        const currentStock = Number(product.inventory?.stockKg ?? 0);
        if (currentStock < reqItem.quantityKg) {
          throw new ApiError(
            `Insufficient stock for ${product.name}. Available: ${currentStock} kg, requested: ${reqItem.quantityKg} kg.`,
            400
          );
        }

        const nextStock = currentStock - reqItem.quantityKg;
        await tx.inventory.update({
          where: { productId: product.id },
          data: { stockKg: nextStock },
        });

        if (nextStock <= 0) {
          await tx.product.update({
            where: { id: product.id },
            data: { isAvailable: false },
          });
        }

        const unitPrice = Number(product.pricePerKg);
        const lineTotal = Number((unitPrice * reqItem.quantityKg).toFixed(2));
        subtotal += lineTotal;

        orderItemsData.push({
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceSnapshot: unitPrice,
          quantityKg: reqItem.quantityKg,
          lineTotal,
        });
      }

      const discount = Math.min(subtotal, data.discount);
      const totalAmount = Number((subtotal - discount).toFixed(2));
      const orderNumber = `FF-${new Date().getFullYear()}-${Date.now()
        .toString()
        .slice(-6)}`;

      return tx.order.create({
        data: {
          orderNumber,
          customerId: customer.id,
          status: "PENDING",
          orderChannel: data.orderChannel,
          subtotal,
          discount,
          totalAmount,
          expectedDeliveryDate: data.expectedDeliveryDate
            ? new Date(data.expectedDeliveryDate)
            : null,
          deliveryAddress: data.deliveryAddress
            ? sanitizeText(data.deliveryAddress)
            : customer.address,
          notes: data.notes ? sanitizeText(data.notes) : null,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          customer: true,
          items: true,
        },
      });
    });

    return NextResponse.json(
      {
        order: {
          ...createdOrder,
          subtotal: Number(createdOrder.subtotal),
          discount: Number(createdOrder.discount),
          totalAmount: Number(createdOrder.totalAmount),
          items: createdOrder.items.map((item) => ({
            ...item,
            unitPriceSnapshot: Number(item.unitPriceSnapshot),
            quantityKg: Number(item.quantityKg),
            lineTotal: Number(item.lineTotal),
          })),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
