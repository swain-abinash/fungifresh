import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { ApiError, handleApiError, sanitizeText } from "@/lib/api-utils";
import { updateOrderStatusSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { customer: true, items: { include: { product: true } } },
    });

    if (!order) {
      throw new ApiError("Order not found", 404);
    }

    return NextResponse.json({
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        totalAmount: Number(order.totalAmount),
        items: order.items.map((i) => ({
          ...i,
          unitPriceSnapshot: Number(i.unitPriceSnapshot),
          quantityKg: Number(i.quantityKg),
          lineTotal: Number(i.lineTotal),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;
    const body = await request.json();
    const data = updateOrderStatusSchema.parse(body);

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!existing) {
        throw new ApiError("Order not found", 404);
      }

      // Restore inventory if cancelling a non-cancelled order
      if (data.status === "CANCELLED" && existing.status !== "CANCELLED") {
        for (const item of existing.items) {
          const inv = await tx.inventory.findUnique({
            where: { productId: item.productId },
          });
          if (inv) {
            const restored = Number(inv.stockKg) + Number(item.quantityKg);
            await tx.inventory.update({
              where: { productId: item.productId },
              data: { stockKg: restored },
            });
            if (restored > 0) {
              await tx.product.update({
                where: { id: item.productId },
                data: { isAvailable: true },
              });
            }
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          status: data.status,
          ...(data.notes !== undefined
            ? { notes: sanitizeText(data.notes) }
            : {}),
        },
        include: { customer: true, items: true },
      });
    });

    return NextResponse.json({
      order: {
        ...updated,
        subtotal: Number(updated.subtotal),
        discount: Number(updated.discount),
        totalAmount: Number(updated.totalAmount),
        items: updated.items.map((i) => ({
          ...i,
          unitPriceSnapshot: Number(i.unitPriceSnapshot),
          quantityKg: Number(i.quantityKg),
          lineTotal: Number(i.lineTotal),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
