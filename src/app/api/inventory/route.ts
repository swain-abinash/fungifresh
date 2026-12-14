import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { ApiError, handleApiError, sanitizeText } from "@/lib/api-utils";
import { inventoryAdjustSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get("type")?.toUpperCase();

    const items = await prisma.inventory.findMany({
      where:
        typeParam === "MUSHROOM" || typeParam === "FISH"
          ? { product: { productType: typeParam } }
          : {},
      include: {
        product: {
          include: {
            category: true,
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
      orderBy: [{ stockKg: "asc" }],
    });

    const formatted = items.map((inv) => ({
      id: inv.id,
      productId: inv.productId,
      productName: inv.product.name,
      productSlug: inv.product.slug,
      productType: inv.product.productType,
      categoryName: inv.product.category.name,
      pricePerKg: Number(inv.product.pricePerKg),
      isAvailable: inv.product.isAvailable,
      stockKg: Number(inv.stockKg),
      reservedKg: Number(inv.reservedKg),
      lowStockThresholdKg: Number(inv.lowStockThresholdKg),
      isLowStock: Number(inv.stockKg) <= Number(inv.lowStockThresholdKg),
      harvestDate: inv.harvestDate ? inv.harvestDate.toISOString() : null,
      batchCode: inv.batchCode,
      notes: inv.notes,
      updatedAt: inv.updatedAt.toISOString(),
      imageUrl:
        inv.product.images[0]?.url ||
        (inv.product.productType === "FISH"
          ? "/images/fish-rohu.jpg"
          : "/images/mushroom-oyster.jpg"),
    }));

    return NextResponse.json({ items: formatted });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdminApiSession();
    const body = await request.json();
    const data = inventoryAdjustSchema.parse(body);

    const updated = await prisma.$transaction(async (tx) => {
      const current = await tx.inventory.findUnique({
        where: { productId: data.productId },
      });
      if (!current) {
        throw new ApiError("Inventory record not found for product", 404);
      }

      const currentStock = Number(current.stockKg);
      let nextStock = currentStock;

      if (data.adjustmentType === "SET") {
        nextStock = data.quantityKg;
      } else if (data.adjustmentType === "ADD") {
        nextStock = currentStock + data.quantityKg;
      } else if (data.adjustmentType === "SUBTRACT") {
        nextStock = Math.max(0, currentStock - data.quantityKg);
      }

      const inv = await tx.inventory.update({
        where: { productId: data.productId },
        data: {
          stockKg: nextStock,
          ...(data.harvestDate !== undefined
            ? {
                harvestDate: data.harvestDate
                  ? new Date(data.harvestDate)
                  : null,
              }
            : {}),
          ...(typeof data.lowStockThresholdKg === "number"
            ? { lowStockThresholdKg: data.lowStockThresholdKg }
            : {}),
          ...(data.batchCode !== undefined
            ? { batchCode: data.batchCode ? sanitizeText(data.batchCode) : null }
            : {}),
          ...(data.notes !== undefined
            ? { notes: data.notes ? sanitizeText(data.notes) : null }
            : {}),
        },
      });

      await tx.product.update({
        where: { id: data.productId },
        data: {
          isAvailable: nextStock > 0,
          ...(data.harvestDate
            ? { harvestDate: new Date(data.harvestDate) }
            : {}),
        },
      });

      return inv;
    });

    return NextResponse.json({
      inventory: {
        ...updated,
        stockKg: Number(updated.stockKg),
        reservedKg: Number(updated.reservedKg),
        lowStockThresholdKg: Number(updated.lowStockThresholdKg),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
