import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError, parsePagination, sanitizeText } from "@/lib/api-utils";
import { getProductsCatalog, productInclude, serializeProduct } from "@/lib/queries";
import { productSchema } from "@/lib/validators";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { page, limit } = parsePagination(searchParams);

    const typeParam = searchParams.get("type")?.toUpperCase();
    const type =
      typeParam === "MUSHROOM" ||
      typeParam === "FISH" ||
      typeParam === "ORGANIC_AGRI"
        ? typeParam
        : "ALL";

    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "newest" ||
      sortParam === "featured"
        ? sortParam
        : "featured";

    const result = await getProductsCatalog({
      type,
      categorySlug: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      featuredOnly: searchParams.get("featured") === "true",
      availableOnly: searchParams.get("available") === "true",
      sort,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminApiSession();
    const body = await request.json();
    const data = productSchema.parse(body);

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existingSlug = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const finalSlug = existingSlug
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const defaultImg =
      data.imageUrl ||
      (data.productType === "FISH"
        ? "/images/fish-rohu.jpg"
        : "/images/mushroom-oyster.jpg");

    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: sanitizeText(data.name),
          slug: finalSlug,
          categoryId: data.categoryId,
          productType: data.productType,
          shortDescription: sanitizeText(data.shortDescription),
          description: sanitizeText(data.description),
          pricePerKg: data.pricePerKg,
          minOrderKg: data.minOrderKg,
          isFeatured: data.isFeatured,
          isAvailable: data.isAvailable && data.stockKg > 0,
          seoTitle: data.seoTitle ? sanitizeText(data.seoTitle) : null,
          seoDescription: data.seoDescription
            ? sanitizeText(data.seoDescription)
            : null,
          variety: data.variety ? sanitizeText(data.variety) : null,
          growingMethod: data.growingMethod
            ? sanitizeText(data.growingMethod)
            : null,
          freshnessInfo: data.freshnessInfo
            ? sanitizeText(data.freshnessInfo)
            : null,
          shelfLifeDays: data.shelfLifeDays ?? null,
          harvestDate: data.harvestDate ? new Date(data.harvestDate) : null,
          species: data.species ? sanitizeText(data.species) : null,
          sizeOrGrade: data.sizeOrGrade ? sanitizeText(data.sizeOrGrade) : null,
          waterSource: data.waterSource ? sanitizeText(data.waterSource) : null,
          catchDate: data.catchDate ? new Date(data.catchDate) : null,
          cleaningOptions: data.cleaningOptions
            ? sanitizeText(data.cleaningOptions)
            : null,
          images: {
            create: {
              url: defaultImg,
              publicId: data.imagePublicId ?? null,
              altText: sanitizeText(data.name),
              isPrimary: true,
              sortOrder: 0,
            },
          },
          inventory: {
            create: {
              stockKg: data.stockKg,
              reservedKg: 0,
              lowStockThresholdKg: data.lowStockThresholdKg,
              harvestDate: data.harvestDate
                ? new Date(data.harvestDate)
                : data.catchDate
                  ? new Date(data.catchDate)
                  : new Date(),
              batchCode: data.batchCode ?? null,
            },
          },
        },
        include: productInclude,
      });

      return product;
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
