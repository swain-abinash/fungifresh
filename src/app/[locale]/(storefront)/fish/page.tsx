import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Fish, CheckCircle2 } from "lucide-react";
import { getCompanySettings, getProductsCatalog } from "@/lib/queries";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Freshwater Fish | River Rohu, Katla, Tilapia & Pangasius",
  description:
    "Order chemical-free freshwater fish raised in aerated ponds by FungiFresh Agro Pvt. Ltd. Custom dressed and delivered chilled on flake ice.",
  alternates: { canonical: "/fish" },
};

export default async function FishPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, catalog, tNav, tHome] = await Promise.all([
    getCompanySettings(),
    getProductsCatalog({ type: "FISH", limit: 12 }),
    getTranslations("nav"),
    getTranslations("home"),
  ]);

  return (
    <div className="pb-16">
      <section className="bg-[#0B63A7] text-white py-12 border-b border-black/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Badge className="bg-white/15 text-white">
              <Fish className="h-3.5 w-3.5" />
              {tHome("fishDivision")}
            </Badge>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold">
              {tHome("freshFish")}
            </h1>
            <p className="text-white/90 text-base sm:text-lg max-w-2xl">
              {tHome("fishDivDesc")}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm text-sky-100 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> 0–4°C Ice Cold Chain
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Whole, Curry Cut &amp; Fillets
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Zero Formalin
              </span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 shadow-xl">
              <Image
                src="/images/fish-rohu.jpg"
                alt="Freshwater Rohu fish on crushed ice"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <Breadcrumbs items={[{ label: tNav("fish") }]} />
        <ProductCatalogClient
          initialProducts={catalog.items}
          initialTotal={catalog.pagination.total}
          initialTotalPages={catalog.pagination.totalPages}
          defaultType="FISH"
          lockType
          whatsappNumber={settings.whatsappNumber}
        />
      </div>
    </div>
  );
}
