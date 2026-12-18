"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Fish,
  Leaf,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Sun,
  ThermometerSnowflake,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { CompanySettingDTO, ProductDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/products/ProductCard";
import { FadeInUp } from "@/components/shared/MotionWrapper";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { FEATURES } from "@/lib/features";

export function HomepageSections({
  featuredProducts,
  settings,
}: {
  featuredProducts: ProductDTO[];
  settings: CompanySettingDTO;
}) {
  const t = useTranslations("home");
  const tFaq = useTranslations("faq");
  const faqItems = tFaq.raw("items") as { q: string; a: string }[];

  return (
    <>
      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--ff-bg)] via-[var(--ff-bg-soft)] to-[var(--ff-bg)] pt-10 pb-18 lg:pt-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-6"
            >
              <Badge variant="leaf" className="px-4 py-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-[var(--ff-primary)]" />
                {t("badge")}
              </Badge>

              <h1 className="font-serif text-4xl font-bold tracking-tight text-[var(--ff-text)] sm:text-5xl lg:text-6xl leading-[1.1]">
                {t("heroTitlePre")}{" "}
                <span className="text-[var(--ff-primary)] underline decoration-[var(--ff-secondary)]/60 decoration-4 underline-offset-6">
                  {t("heroTitleHighlight")}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--ff-text-muted)] leading-relaxed max-w-xl">
                {t("heroDesc")}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button asChild size="lg">
                  <Link href="/products">
                    {t("exploreProducts")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/contact">{t("contactUs")}</Link>
                </Button>
                <Button asChild variant="whatsapp" size="lg">
                  <a
                    href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t("orderWhatsapp")}
                  </a>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--ff-border)]">
                <div>
                  <p className="text-2xl font-extrabold text-[var(--ff-primary)]">
                    5:30 AM
                  </p>
                  <p className="text-xs font-medium text-[var(--ff-text-muted)]">
                    {t("statDawn")}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-[var(--ff-secondary)]">
                    100%
                  </p>
                  <p className="text-xs font-medium text-[var(--ff-text-muted)]">
                    {t("statPure")}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-[var(--ff-accent-blue)]">
                    0–4°C
                  </p>
                  <p className="text-xs font-medium text-[var(--ff-text-muted)]">
                    {t("statCold")}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--ff-border)] shadow-2xl">
                <Image
                  src={
                    FEATURES.fisheries
                      ? "/images/hero-farm.jpg"
                      : "/images/mushroom-palachatu.jpg"
                  }
                  alt={
                    FEATURES.fisheries
                      ? "Freshly harvested mushrooms and freshwater fish at ShroomBari farm"
                      : "Freshly harvested Odisha Palachatu and organic mushrooms at ShroomBari farm"
                  }
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--ff-surface)]/95 backdrop-blur-md p-4 shadow-lg border border-[var(--ff-border)]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ff-badge-bg)] text-[var(--ff-primary)]">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[var(--ff-text)]">
                        {t("coldChainTitle")}
                      </p>
                      <p className="text-xs text-[var(--ff-text-muted)]">
                        {t("coldChainSub")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="forest">{t("zeroMiddlemen")}</Badge>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. BUSINESS CATEGORIES */}
      <section className="py-18 bg-[var(--ff-surface)] border-y border-[var(--ff-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-3">
              {t("divisionsBadge")}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("divisionsTitle")}
            </h2>
            <p className="mt-3 text-[var(--ff-text-muted)]">
              {t("divisionsSub")}
            </p>
          </FadeInUp>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <FadeInUp delay={0.05}>
              <Link
                href="/mushrooms"
                className="group relative block overflow-hidden rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface-alt)] shadow-sm hover:shadow-xl transition-all"
              >
                <div className="relative h-72 w-full overflow-hidden">
                  <Image
                    src="/images/mushroom-oyster.jpg"
                    alt="Fresh and dried organic mushrooms cultivated by ShroomBari"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <Badge variant="default" className="bg-white/95 text-[#14532D]">
                      <Sprout className="h-3.5 w-3.5" />
                      {t("mushroomDivision")}
                    </Badge>
                  </div>
                  <div className="absolute bottom-5 left-6 right-6 text-white">
                    <h3 className="font-serif text-2xl font-bold">
                      {t("freshMushrooms")}
                    </h3>
                    <p className="mt-1 text-sm text-white/90">
                      {t("mushroomDivDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-6 py-4 bg-[var(--ff-surface)]">
                  <span className="text-sm font-semibold text-[var(--ff-primary)]">
                    {t("browseMushroom")}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--ff-primary)] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </FadeInUp>

            <FadeInUp delay={0.12}>
              {FEATURES.fisheries ? (
                <Link
                  href="/fish"
                  className="group relative block overflow-hidden rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface-alt)] shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="relative h-72 w-full overflow-hidden">
                    <Image
                      src="/images/fish-rohu.jpg"
                      alt="Freshwater Rohu, Katla and Tilapia fish from ShroomBari ponds"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <Badge variant="ocean">
                        <Fish className="h-3.5 w-3.5" />
                        {t("fishDivision")}
                      </Badge>
                    </div>
                    <div className="absolute bottom-5 left-6 right-6 text-white">
                      <h3 className="font-serif text-2xl font-bold">
                        {t("freshFish")}
                      </h3>
                      <p className="mt-1 text-sm text-white/90">
                        {t("fishDivDesc")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4 bg-[var(--ff-surface)]">
                    <span className="text-sm font-semibold text-[var(--ff-accent-blue)]">
                      {t("browseFish")}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[var(--ff-accent-blue)] transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ) : (
                <Link
                  href="/products"
                  className="group relative block overflow-hidden rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface-alt)] shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="relative h-72 w-full overflow-hidden">
                    <Image
                      src="/images/mushroom-shiitake.jpg"
                      alt="Sun-dried gourmet mushrooms and mushroom powder by ShroomBari"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <Badge variant="earth">
                        <Sun className="h-3.5 w-3.5" />
                        {t("driedDivision")}
                      </Badge>
                    </div>
                    <div className="absolute bottom-5 left-6 right-6 text-white">
                      <h3 className="font-serif text-2xl font-bold">
                        {t("driedMushroomsTitle")}
                      </h3>
                      <p className="mt-1 text-sm text-white/90">
                        {t("driedMushroomsDesc")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4 bg-[var(--ff-surface)]">
                    <span className="text-sm font-semibold text-[var(--ff-primary)]">
                      {t("browseDried")}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[var(--ff-primary)] transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              )}
            </FadeInUp>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PRODUCTS */}
      <section className="py-18 bg-[var(--ff-bg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="leaf" className="mb-3">
                {t("featuredBadge")}
              </Badge>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                {t("featuredTitle")}
              </h2>
              <p className="mt-2 text-[var(--ff-text-muted)]">
                {t("featuredSub")}
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/products">
                {t("viewAllProducts")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsappNumber}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE SHROOMBARI? */}
      <section className="py-18 bg-[var(--ff-surface)] border-y border-[var(--ff-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-3">
              {t("whyBadge")}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("whyTitle")}
            </h2>
          </FadeInUp>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Leaf,
                title: "Zero Chemicals & Formalin",
                desc: "No bleaching agents on mushrooms and zero ammonia or formalin preservatives on fish.",
              },
              {
                icon: ThermometerSnowflake,
                title: "Farm-to-Kitchen Cold Chain",
                desc: "Pre-cooled within 30 minutes of harvest and dispatched in insulated 0–4°C crates.",
              },
              {
                icon: ShieldCheck,
                title: "Traceable Harvest Batches",
                desc: "Every crate carries a batch code, exact harvest/catch date, and water-quality log.",
              },
              {
                icon: PackageCheck,
                title: "Retail & HORECA Flexibility",
                desc: "Order from 500g kitchen packs up to 200 kg/week recurring restaurant & mart supply.",
              },
            ].map((item, idx) => (
              <FadeInUp key={item.title} delay={idx * 0.05}>
                <div className="h-full rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-bg)] p-6 hover:border-[var(--ff-secondary)] transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] mb-4">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--ff-text-muted)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>

      {/* 7. OUR FARMING PROCESS */}
      <section className="py-18 bg-[var(--ff-bg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <FadeInUp className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--ff-border)] shadow-lg">
                <Image
                  src="/images/about-farm.jpg"
                  alt="ShroomBari climate-controlled mushroom rooms and aquaculture ponds"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </FadeInUp>

            <div className="lg:col-span-7 space-y-6">
              <Badge variant="leaf">{t("processBadge")}</Badge>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                {t("processTitle")}
              </h2>
              <p className="text-[var(--ff-text-muted)]">{t("processSub")}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    step: "01",
                    title: "Organic Substrate & Clean Water",
                    desc: "Steam-pasteurized paddy straw for mushrooms; dissolved-oxygen monitored ponds for fish.",
                  },
                  {
                    step: "02",
                    title: "Dawn Hand-Harvesting",
                    desc: "Picked at 5:30 AM at peak cap firmness and net-harvested fresh to order.",
                  },
                  {
                    step: "03",
                    title: "Hygienic Grading & Drying",
                    desc: "Food-grade sorting, solar mushroom dehydration, fish dressing, and chilled packing.",
                  },
                  {
                    step: "04",
                    title: "Direct Chilled Delivery",
                    desc: "Dispatched within hours directly from farm to your doorstep or commercial kitchen.",
                  },
                ].map((p) => (
                  <div
                    key={p.step}
                    className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5"
                  >
                    <span className="text-xs font-extrabold tracking-widest text-[var(--ff-secondary)]">
                      STEP {p.step}
                    </span>
                    <h3 className="mt-1 font-bold">{p.title}</h3>
                    <p className="mt-1.5 text-xs text-[var(--ff-text-muted)] leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FRESHNESS & QUALITY COMMITMENT */}
      <section className="py-16 bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge className="bg-white/15 text-white">
                <Droplets className="h-3.5 w-3.5" />
                {t("qualityBadge")}
              </Badge>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                {t("qualityTitle")}
              </h2>
              <p className="opacity-90 leading-relaxed">{t("qualitySub")}</p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                "RO-filtered misting in grow rooms",
                "Zero antibiotic aquaculture feed",
                "FSSAI-aligned hygienic cutting desk",
                "Same-day replacement guarantee",
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 rounded-2xl bg-white/10 p-4 border border-white/15"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#A8DC8F] shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. WHOLESALE & BULK ORDERS */}
      <section className="py-18 bg-[var(--ff-surface)] border-b border-[var(--ff-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-bg-soft)] p-8 sm:p-12 shadow-sm">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 space-y-4">
                <Badge variant="forest">{t("wholesaleBadge")}</Badge>
                <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                  {t("wholesaleTitle")}
                </h2>
                <p className="text-[var(--ff-text-muted)] leading-relaxed">
                  {t("wholesaleSub")}
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col gap-3">
                <Button asChild size="lg" className="w-full">
                  <Link href="/contact#wholesale">
                    {t("requestQuote")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="lg" className="w-full">
                  <a
                    href={buildGeneralWhatsAppUrl(
                      settings.whatsappNumber,
                      "Hello ShroomBari! I would like to enquire about Wholesale / Bulk supply pricing."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t("whatsappBulk")}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CUSTOMER TESTIMONIALS */}
      <section className="py-18 bg-[var(--ff-bg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-3">
              {t("testimonialsBadge")}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("testimonialsTitle")}
            </h2>
          </FadeInUp>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Chef Vikram Nair",
                role: "Executive Chef, Green Leaf Bistro",
                quote:
                  "The Pearl Oyster and Shiitake mushrooms arrive before 8 AM still cool from the grow house. Zero waterlogging in our sauté pans.",
              },
              {
                name: "Meera Joshi",
                role: "Home Customer, Pune",
                quote:
                  "Ordering River Rohu on WhatsApp takes 30 seconds. The Bengali cuts are spotless, sweet-tasting, and completely free of muddy odor.",
              },
              {
                name: "Sandeep Kulkarni",
                role: "FreshMart Organic Stores",
                quote:
                  "ShroomBari is our most reliable farm supplier. Their harvest-date labels and clean packaging sell out on our shelves every single day.",
              },
            ].map((item, idx) => (
              <FadeInUp key={item.name} delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 text-amber-500 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[var(--ff-text-muted)] leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[var(--ff-border)]">
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-xs text-[var(--ff-secondary)] font-medium">
                      {item.role}
                    </p>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>

      {/* 10.5 MUSHROOM FAQS (SEO & BUYER CLARITY) */}
      <section className="py-16 bg-[var(--ff-bg)] border-t border-[var(--ff-border)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="default" className="mb-3">
              {tFaq("badge")}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {tFaq("title")}
            </h2>
          </FadeInUp>

          <div className="space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5 shadow-sm transition-colors open:border-[var(--ff-secondary)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-base text-[var(--ff-text)]">
                  <span>{item.q}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[var(--ff-primary)] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ff-text-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 11. CONTACT AND WHATSAPP CTA */}
      <section className="py-18 bg-[var(--ff-surface)] border-t border-[var(--ff-border)]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <Badge variant="leaf">{t("ctaBadge")}</Badge>
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            {t("ctaTitle")}
          </h2>
          <p className="text-[var(--ff-text-muted)] max-w-2xl mx-auto">
            {t("ctaSub")}
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Button asChild size="lg">
              <Link href="/products">
                {t("browseCatalog")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="whatsapp" size="lg">
              <a
                href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                {t("orderWhatsapp")} ({settings.phone})
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">{t("contactForm")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
