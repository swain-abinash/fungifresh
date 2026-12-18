import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCompanySettings, getProductsCatalog } from "@/lib/queries";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Mushroom & Farm Products | Retail & Bulk Kg Catalog",
  description:
    "Browse 14+ fresh mushrooms, sun-dried gourmet mushrooms, mushroom protein powder, and circular organic agro produce from ShroomBari Pvt. Ltd.",
  keywords: [
    "mushroom catalog India",
    "wholesale mushroom price per kg",
    "Odisha mushroom supplier",
    "sun dried mushrooms online",
    "ShroomBari products",
  ],
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, catalog, tNav] = await Promise.all([
    getCompanySettings(),
    getProductsCatalog({ type: "ALL", limit: 12 }),
    getTranslations("nav"),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs items={[{ label: tNav("products") }]} />

      <div className="max-w-2xl space-y-3">
        <Badge variant="leaf">Live Farm Catalog</Badge>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">
          {tNav("products")}
        </h1>
        <p className="text-[var(--ff-text-muted)]">
          Fresh mushrooms, dehydrated gourmet mushrooms, freshwater fish, and
          organic agriculture produce synced with our MariaDB farm ledger.
        </p>
      </div>

      <ProductCatalogClient
        initialProducts={catalog.items}
        initialTotal={catalog.pagination.total}
        initialTotalPages={catalog.pagination.totalPages}
        defaultType="ALL"
        whatsappNumber={settings.whatsappNumber}
      />
    </div>
  );
}
