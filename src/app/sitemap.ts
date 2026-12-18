import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { FEATURES } from "@/lib/features";
import { routing } from "@/i18n/routing";

export const dynamic = "force-dynamic";

function buildLocalizedUrl(baseUrl: string, locale: string, path: string): string {
  const cleanPath = path === "" ? "" : path;
  if (locale === routing.defaultLocale) {
    return `${baseUrl}${cleanPath}`;
  }
  return `${baseUrl}/${locale}${cleanPath}`;
}

function buildLanguageAlternates(baseUrl: string, path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = buildLocalizedUrl(baseUrl, locale, path);
  }
  return languages;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const staticPaths = [
    "",
    "/products",
    "/mushrooms",
    ...(FEATURES.fisheries ? ["/fish"] : []),
    "/about",
    "/contact",
  ];

  const staticRoutes: MetadataRoute.Sitemap = [];
  for (const path of staticPaths) {
    const languages = buildLanguageAlternates(baseUrl, path);
    for (const locale of routing.locales) {
      staticRoutes.push({
        url: buildLocalizedUrl(baseUrl, locale, path),
        lastModified: new Date(),
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? (locale === "en" ? 1.0 : 0.9) : locale === "en" ? 0.85 : 0.75,
        alternates: { languages },
      });
    }
  }

  try {
    const products = await prisma.product.findMany({
      where: FEATURES.fisheries ? {} : { productType: { not: "FISH" } },
      select: { slug: true, updatedAt: true },
    });

    const productRoutes: MetadataRoute.Sitemap = [];
    for (const p of products) {
      const path = `/products/${p.slug}`;
      const languages = buildLanguageAlternates(baseUrl, path);
      for (const locale of routing.locales) {
        productRoutes.push({
          url: buildLocalizedUrl(baseUrl, locale, path),
          lastModified: p.updatedAt,
          changeFrequency: "daily",
          priority: locale === "en" ? 0.8 : 0.7,
          alternates: { languages },
        });
      }
    }

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
