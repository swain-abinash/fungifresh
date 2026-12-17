import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Sprout, Fish, Wheat, ShieldCheck, Droplets, Leaf } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us | Our Farm-to-Table Story & Roadmap",
  description:
    "Learn about ShroomBari Agro Pvt. Ltd. — our organic mushroom farms, sustainable freshwater fisheries, and roadmap into complete organic agriculture.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tNav = await getTranslations("nav");
  const tHome = await getTranslations("home");

  return (
    <div className="pb-16">
      <section className="bg-[var(--ff-bg)] pt-10 pb-16 border-b border-[var(--ff-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: tNav("about") }]} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <Badge variant="leaf">ShroomBari Agro Pvt. Ltd.</Badge>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
                Building India&apos;s Trusted Integrated Agro &amp; Aquaculture Brand
              </h1>
              <p className="text-[var(--ff-text-muted)] text-base sm:text-lg leading-relaxed">
                ShroomBari Agro Pvt. Ltd. was founded on a straightforward
                promise:{" "}
                <strong className="text-[var(--ff-primary)]">
                  Freshness for a Healthier Tomorrow.
                </strong>{" "}
                We cultivate fresh &amp; dried mushrooms and raise clean
                freshwater fish on our own bio-secure farms for direct delivery.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/products">
                    {tHome("exploreProducts")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/contact">{tHome("contactUs")}</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--ff-border)] shadow-xl">
                <Image
                  src="/images/about-farm.jpg"
                  alt="ShroomBari integrated mushroom farm and freshwater aquaculture ponds"
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[var(--ff-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <Badge variant="default">Phased Business Platform</Badge>
            <h2 className="font-serif text-3xl font-bold">
              From Specialized Fungi &amp; Fisheries to Complete Organic Food
            </h2>
            <p className="text-[var(--ff-text-muted)]">
              Our circular farm model recycles mushroom compost into
              nutrient-rich agro-fertilizer while keeping pond water clean.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                phase: "Phase 01 · Active",
                icon: Sprout,
                title: "Fresh & Dried Mushroom Production",
                desc: "Daily harvests of Pearl Oyster, White Button, Shiitake, Milky, and solar-dried mushrooms with zero bleaching agents.",
              },
              {
                phase: "Phase 02 · Active",
                icon: Fish,
                title: "Freshwater Fish Farming",
                desc: "Clean, aerated pond cultivation of Rohu, Katla, Tilapia, and Pangasius — custom dressed and packed on flake ice.",
              },
              {
                phase: "Phase 03 · Expanding",
                icon: Wheat,
                title: "Organic Agro & Food Products",
                desc: "Scaling into farm-fresh microgreens, organic vegetables, cold-pressed oils, and value-added mushroom & seafood pantry foods.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-bg)] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <Badge variant="leaf">{item.phase}</Badge>
                </div>
                <h3 className="text-xl font-bold">{item.title}</h3>
                <p className="text-sm text-[var(--ff-text-muted)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <Leaf className="h-7 w-7 text-[#A8DC8F]" />
            <h3 className="font-serif text-xl font-bold">Circular Sustainability</h3>
            <p className="text-sm opacity-90">
              Spent mushroom substrate becomes organic soil conditioner for our
              agro plots, minimizing farm waste.
            </p>
          </div>
          <div className="space-y-2">
            <Droplets className="h-7 w-7 text-[#A8DC8F]" />
            <h3 className="font-serif text-xl font-bold">Strict Bio-Safety</h3>
            <p className="text-sm opacity-90">
              Daily dissolved-oxygen, ammonia, and pH checks across all ponds
              and climate-monitored fruiting rooms.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="h-7 w-7 text-[#A8DC8F]" />
            <h3 className="font-serif text-xl font-bold">Transparent Pricing</h3>
            <p className="text-sm opacity-90">
              Fair per-kilogram rates for families and predictable contract
              margins for restaurants and retail stores.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
