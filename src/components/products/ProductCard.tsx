"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Calendar,
  Fish,
  GitCompareArrows,
  Heart,
  MessageCircle,
  Sprout,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { localizeProduct } from "@/lib/localize-product";
import { useCustomerPreferences } from "@/components/providers/CustomerPreferencesProvider";

export function ProductCard({
  product,
  whatsappNumber,
  layout = "grid",
}: {
  product: ProductDTO;
  whatsappNumber: string;
  layout?: "grid" | "list";
}) {
  const locale = useLocale();
  const t = useTranslations("catalog");
  const localized = localizeProduct(product, locale);
  const { isWishlisted, toggleWishlist, compareIds, toggleCompare } =
    useCustomerPreferences();

  const isFish = localized.productType === "FISH";
  const harvestOrCatch = isFish ? localized.catchDate : localized.harvestDate;
  const wishlisted = isWishlisted(localized.id);
  const compared = compareIds.includes(localized.id);

  const waHref = buildWhatsAppUrl({
    productName: localized.name,
    quantityKg: localized.minOrderKg >= 1 ? localized.minOrderKg : 1,
    expectedDelivery: "Tomorrow",
    unitPrice: localized.pricePerKg,
    whatsappNumber,
  });

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex overflow-hidden rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-text)] shadow-[0_6px_24px_-10px_rgba(20,83,45,0.12)] hover:shadow-[0_14px_34px_-10px_rgba(20,83,45,0.2)] transition-shadow",
        layout === "list" ? "flex-col sm:flex-row" : "flex-col"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-[var(--ff-bg-soft)] shrink-0",
          layout === "list"
            ? "aspect-[4/3] sm:aspect-auto sm:w-64 sm:min-h-[210px]"
            : "aspect-[4/3] w-full"
        )}
      >
        <Link href={`/products/${localized.slug}`} className="block h-full w-full">
          <Image
            src={localized.primaryImage}
            alt={localized.name}
            fill
            sizes={
              layout === "list"
                ? "(max-width: 640px) 100vw, 256px"
                : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            }
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={isFish ? "ocean" : "default"} className="shadow-sm">
            {isFish ? (
              <Fish className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Sprout className="h-3 w-3" aria-hidden="true" />
            )}
            {localized.categoryName}
          </Badge>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(localized.id)}
            aria-label={wishlisted ? t("removeWishlist") : t("saveWishlist")}
            title={wishlisted ? t("removeWishlist") : t("saveWishlist")}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors cursor-pointer",
              wishlisted
                ? "bg-red-600 text-white"
                : "bg-white/95 text-[#16241B] hover:bg-white"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
          </button>
        </div>

        <div className="absolute bottom-3 right-3">
          {localized.isAvailable ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#14532D] shadow-sm">
              {localized.stockKg} {t("left")}
            </span>
          ) : (
            <span className="rounded-full bg-red-600/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {t("outOfStock")}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ff-secondary)]">
              {isFish
                ? localized.species || "Freshwater Aquaculture"
                : localized.variety || "Organic Cultivation"}
            </p>
            <Link href={`/products/${localized.slug}`}>
              <h3 className="mt-1 text-lg font-bold text-[var(--ff-text)] group-hover:text-[var(--ff-primary)] transition-colors line-clamp-1">
                {localized.name}
              </h3>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => toggleCompare(localized.id)}
            aria-pressed={compared}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer shrink-0",
              compared
                ? "border-[var(--ff-primary)] bg-[var(--ff-badge-bg)] text-[var(--ff-badge-text)]"
                : "border-[var(--ff-border)] text-[var(--ff-text-muted)] hover:border-[var(--ff-primary)]"
            )}
          >
            <GitCompareArrows className="h-3 w-3" />
            {compared ? t("addedCompare") : t("addCompare")}
          </button>
        </div>

        <p className="mt-2 text-sm text-[var(--ff-text-muted)] line-clamp-2 flex-1">
          {localized.shortDescription}
        </p>

        <div className="mt-3 flex items-center gap-2 text-xs text-[var(--ff-text-muted)]">
          <Calendar className="h-3.5 w-3.5 text-[var(--ff-secondary)]" />
          <span>
            {isFish ? t("caught") : t("harvested")} {formatDate(harvestOrCatch)}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--ff-border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xl font-extrabold text-[var(--ff-primary)]">
              {formatINR(localized.pricePerKg)}
            </span>
            <span className="text-xs font-medium text-[var(--ff-text-muted)]">
              {" "}
              {t("perKg")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/products/${localized.slug}`}>
                {t("viewDetails")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            {localized.isAvailable && (
              <Button
                asChild
                variant="whatsapp"
                size="sm"
                aria-label={`Order ${localized.name} via WhatsApp`}
              >
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
