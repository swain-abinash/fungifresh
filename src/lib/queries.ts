import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FEATURES } from "@/lib/features";
import type { CompanySettingDTO, ProductDTO } from "@/types";

export const productInclude = {
  category: true,
  images: {
    orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
  },
  inventory: true,
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export function serializeProduct(p: ProductWithRelations): ProductDTO {
  const stockKg = Number(p.inventory?.stockKg ?? 0);
  const primaryImage =
    p.images.find((img) => img.isPrimary)?.url ||
    p.images[0]?.url ||
    (p.productType === "FISH"
      ? "/images/fish-rohu.jpg"
      : "/images/mushroom-oyster.jpg");

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    categorySlug: p.category.slug,
    productType: p.productType,
    shortDescription: p.shortDescription,
    description: p.description,
    pricePerKg: Number(p.pricePerKg),
    unit: p.unit,
    minOrderKg: Number(p.minOrderKg),
    isFeatured: p.isFeatured,
    isAvailable: p.isAvailable && stockKg > 0,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    variety: p.variety,
    growingMethod: p.growingMethod,
    freshnessInfo: p.freshnessInfo,
    shelfLifeDays: p.shelfLifeDays,
    harvestDate: p.harvestDate ? p.harvestDate.toISOString() : null,
    species: p.species,
    sizeOrGrade: p.sizeOrGrade,
    waterSource: p.waterSource,
    catchDate: p.catchDate ? p.catchDate.toISOString() : null,
    cleaningOptions: p.cleaningOptions,
    stockKg,
    lowStockThresholdKg: Number(p.inventory?.lowStockThresholdKg ?? 10),
    batchCode: p.inventory?.batchCode ?? null,
    images: p.images.map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
      isPrimary: img.isPrimary,
    })),
    primaryImage,
  };
}

export async function getCompanySettings(): Promise<CompanySettingDTO> {
  const settings = await prisma.companySetting.findUnique({
    where: { id: "default" },
  });
  if (!settings) {
    return {
      companyName: "FungiFresh Pvt. Ltd.",
      tagline: "Freshness from Farm to Table.",
      email: "hello@fungifresh.com",
      phone: "+91 82607 86910",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918260786910",
      address: "Plot 42, Green Valley Agro & Aquaculture Park, Nashik Road, Maharashtra 422101",
      cityState: "Nashik, Maharashtra, India",
      businessHours: "Mon - Sun: 6:00 AM - 8:00 PM",
      announcementText: "Morning-harvested Oyster Mushrooms & Fresh River Rohu — Same-day Farm Dispatch Available!",
      announcementActive: true,
    };
  }

  return {
    companyName: settings.companyName,
    tagline: settings.tagline,
    email: settings.email,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber,
    address: settings.address,
    cityState: settings.cityState,
    businessHours: settings.businessHours,
    announcementText: settings.announcementText,
    announcementActive: settings.announcementActive,
  };
}

export async function getProductsCatalog(params: {
  type?: "MUSHROOM" | "FISH" | "ORGANIC_AGRI" | "ALL";
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  availableOnly?: boolean;
  includeDisabledDivisions?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "featured";
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 12));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};
  if (params.type && params.type !== "ALL") {
    if (!params.includeDisabledDivisions && !FEATURES.fisheries && params.type === "FISH") {
      return {
        items: [],
        pagination: { page, limit, total: 0, totalPages: 1 },
      };
    }
    where.productType = params.type;
  } else if (!params.includeDisabledDivisions && !FEATURES.fisheries) {
    where.productType = { not: "FISH" };
  }
  if (params.categorySlug) {
    where.category = { slug: params.categorySlug };
  }
  if (params.featuredOnly) {
    where.isFeatured = true;
  }
  if (params.availableOnly) {
    where.isAvailable = true;
    where.inventory = { stockKg: { gt: 0 } };
  }
  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { name: { contains: q } },
      { shortDescription: { contains: q } },
      { variety: { contains: q } },
      { species: { contains: q } },
    ];
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { createdAt: "desc" },
  ];
  if (params.sort === "price_asc") {
    orderBy = [{ pricePerKg: "asc" }];
  } else if (params.sort === "price_desc") {
    orderBy = [{ pricePerKg: "desc" }];
  } else if (params.sort === "newest") {
    orderBy = [{ createdAt: "desc" }];
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: items.map(serializeProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
