import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Sprout, CheckCircle2 } from "lucide-react";
import { getCompanySettings, getProductsCatalog } from "@/lib/queries";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buy Fresh & Dried Mushrooms | Palachatu, Button, Oyster & Shiitake",
  description:
    "Order freshly harvested Odisha Palachatu (Paddy Straw), White & Cremini Button, Pearl, Grey, Pink & King Oyster, Shiitake, Milky, Lion's Mane & Sun-Dried Mushrooms direct from ShroomBari Pvt. Ltd.",
  keywords: [
    "buy fresh mushrooms Odisha",
    "Odisha Palachatu paddy straw mushroom",
    "white button mushroom per kg price",
    "pearl oyster mushroom farm",
    "shiitake mushroom fresh India",
    "dried mushroom powder",
  ],
  alternates: { canonical: "/mushrooms" },
};

export default async function MushroomsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, catalog, tNav, tHome] = await Promise.all([
    getCompanySettings(),
    getProductsCatalog({ type: "MUSHROOM", limit: 12 }),
    getTranslations("nav"),
    getTranslations("home"),
  ]);

  return (
    <div className="pb-16">
      <section className="bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] py-12 border-b border-black/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Badge className="bg-white/15 text-white">
              <Sprout className="h-3.5 w-3.5" />
              {tHome("mushroomDivision")}
            </Badge>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold">
              {tHome("freshMushrooms")}
            </h1>
            <p className="opacity-90 text-base sm:text-lg max-w-2xl">
              {tHome("mushroomDivDesc")}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm text-[#A8DC8F] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Dawn Harvested
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Solar Dried Varieties
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Retail &amp; Bulk Trays
              </span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 shadow-xl">
              <Image
                src="/images/mushroom-oyster.jpg"
                alt="Freshly harvested Pearl Oyster Mushrooms"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <Breadcrumbs items={[{ label: tNav("mushrooms") }]} />
        <ProductCatalogClient
          initialProducts={catalog.items}
          initialTotal={catalog.pagination.total}
          initialTotalPages={catalog.pagination.totalPages}
          defaultType="MUSHROOM"
          lockType
          whatsappNumber={settings.whatsappNumber}
        />
      </div>
    </div>
  );
}
