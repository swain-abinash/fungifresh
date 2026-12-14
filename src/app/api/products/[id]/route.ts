import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { ApiError, handleApiError, sanitizeText } from "@/lib/api-utils";
import { productInclude, serializeProduct } from "@/lib/queries";
import { productUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: productInclude,
    });

    if (!product) {
      throw new ApiError("Product not found", 404);
    }

    return NextResponse.json({ product: serializeProduct(product) });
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
    const data = productUpdateSchema.parse(body);

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { inventory: true, images: true },
    });
    if (!existing) {
      throw new ApiError("Product not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const nextStock =
        typeof data.stockKg === "number"
          ? data.stockKg
          : Number(existing.inventory?.stockKg ?? 0);

      if (typeof data.stockKg === "number" || data.lowStockThresholdKg !== undefined || data.batchCode !== undefined) {
        await tx.inventory.upsert({
          where: { productId: id },
          update: {
            ...(typeof data.stockKg === "number" ? { stockKg: data.stockKg } : {}),
            ...(typeof data.lowStockThresholdKg === "number"
              ? { lowStockThresholdKg: data.lowStockThresholdKg }
              : {}),
            ...(data.batchCode !== undefined ? { batchCode: data.batchCode } : {}),
          },
          create: {
            productId: id,
            stockKg: data.stockKg ?? 0,
            lowStockThresholdKg: data.lowStockThresholdKg ?? 10,
            batchCode: data.batchCode ?? null,
          },
        });
      }

      if (data.imageUrl) {
        await tx.productImage.updateMany({
          where: { productId: id },
          data: { isPrimary: false },
        });
        await tx.productImage.create({
          data: {
            productId: id,
            url: data.imageUrl,
            publicId: data.imagePublicId ?? null,
            altText: data.name ? sanitizeText(data.name) : existing.name,
            isPrimary: true,
            sortOrder: 0,
          },
        });
      }

      const nextAvailable =
        data.isAvailable !== undefined
          ? data.isAvailable && nextStock > 0
          : existing.isAvailable && nextStock > 0;

      return tx.product.update({
        where: { id },
        data: {
          ...(data.name ? { name: sanitizeText(data.name) } : {}),
          ...(data.categoryId ? { categoryId: data.categoryId } : {}),
          ...(data.productType ? { productType: data.productType } : {}),
          ...(data.shortDescription
            ? { shortDescription: sanitizeText(data.shortDescription) }
            : {}),
          ...(data.description
            ? { description: sanitizeText(data.description) }
            : {}),
          ...(typeof data.pricePerKg === "number"
            ? { pricePerKg: data.pricePerKg }
            : {}),
          ...(typeof data.minOrderKg === "number"
            ? { minOrderKg: data.minOrderKg }
            : {}),
          ...(data.isFeatured !== undefined
            ? { isFeatured: data.isFeatured }
            : {}),
          isAvailable: nextAvailable,
          ...(data.seoTitle !== undefined
            ? { seoTitle: data.seoTitle ? sanitizeText(data.seoTitle) : null }
            : {}),
          ...(data.seoDescription !== undefined
            ? {
                seoDescription: data.seoDescription
                  ? sanitizeText(data.seoDescription)
                  : null,
              }
            : {}),
          ...(data.variety !== undefined ? { variety: data.variety } : {}),
          ...(data.growingMethod !== undefined
            ? { growingMethod: data.growingMethod }
            : {}),
          ...(data.freshnessInfo !== undefined
            ? { freshnessInfo: data.freshnessInfo }
            : {}),
          ...(data.shelfLifeDays !== undefined
            ? { shelfLifeDays: data.shelfLifeDays }
            : {}),
          ...(data.harvestDate !== undefined
            ? { harvestDate: data.harvestDate ? new Date(data.harvestDate) : null }
            : {}),
          ...(data.species !== undefined ? { species: data.species } : {}),
          ...(data.sizeOrGrade !== undefined
            ? { sizeOrGrade: data.sizeOrGrade }
            : {}),
          ...(data.waterSource !== undefined
            ? { waterSource: data.waterSource }
            : {}),
          ...(data.catchDate !== undefined
            ? { catchDate: data.catchDate ? new Date(data.catchDate) : null }
            : {}),
          ...(data.cleaningOptions !== undefined
            ? { cleaningOptions: data.cleaningOptions }
            : {}),
        },
        include: productInclude,
      });
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;

    const orderItemsCount = await prisma.orderItem.count({
      where: { productId: id },
    });

    if (orderItemsCount > 0) {
      throw new ApiError(
        "This product has historical orders and cannot be hard-deleted. Mark it as unavailable instead.",
        409
      );
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
