"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Search,
  SlidersHorizontal,
  Loader2,
  Sprout,
  Fish,
  LayoutGrid,
  List,
  Sun,
  Wheat,
  Heart,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductComparisonModal } from "@/components/products/ProductComparisonModal";
import { useCustomerPreferences } from "@/components/providers/CustomerPreferencesProvider";
import { cn } from "@/lib/utils";
import { FEATURES } from "@/lib/features";

type FilterBucket = "ALL" | "FRESH_MUSHROOM" | "DRIED_MUSHROOM" | "FISH" | "ORGANIC_AGRI";

interface Props {
  initialProducts: ProductDTO[];
  initialTotal: number;
  initialTotalPages: number;
  defaultType?: "ALL" | "MUSHROOM" | "FISH";
  lockType?: boolean;
  whatsappNumber: string;
}

export function ProductCatalogClient({
  initialProducts,
  initialTotal,
  initialTotalPages,
  defaultType = "ALL",
  lockType = false,
  whatsappNumber,
}: Props) {
  const t = useTranslations("catalog");
  const { prefs, updatePrefs, wishlistIds, recentSlugs } =
    useCustomerPreferences();

  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [allKnownProducts, setAllKnownProducts] =
    useState<ProductDTO[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [bucket, setBucket] = useState<FilterBucket>(
    defaultType === "MUSHROOM"
      ? "FRESH_MUSHROOM"
      : defaultType === "FISH"
        ? "FISH"
        : "ALL"
  );
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<
    "featured" | "price_asc" | "price_desc" | "newest"
  >("featured");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const layout = prefs.defaultLayout;

  useEffect(() => {
    if (!hasInteracted) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          sort,
          page: String(page),
          limit: "12",
        });

        if (bucket === "FRESH_MUSHROOM") {
          params.set("type", "MUSHROOM");
          params.set("category", "fresh-mushrooms");
        } else if (bucket === "DRIED_MUSHROOM") {
          params.set("type", "MUSHROOM");
          params.set("category", "dried-mushrooms");
        } else if (bucket === "FISH") {
          params.set("type", "FISH");
        } else if (bucket === "ORGANIC_AGRI") {
          params.set("type", "ORGANIC_AGRI");
        } else if (lockType && defaultType !== "ALL") {
          params.set("type", defaultType);
        } else {
          params.set("type", "ALL");
        }

        if (search.trim()) params.set("search", search.trim());
        if (availableOnly) params.set("available", "true");

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load products");
        const data = await res.json();
        setProducts(data.items);
        setAllKnownProducts((prev) => {
          const map = new Map(prev.map((item) => [item.id, item]));
          for (const item of data.items as ProductDTO[]) {
            map.set(item.id, item);
          }
          return Array.from(map.values());
        });
        setTotal(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Could not refresh catalog. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [bucket, search, sort, availableOnly, page, hasInteracted, lockType, defaultType]);

  const displayedProducts = wishlistOnly
    ? products.filter((p) => wishlistIds.includes(p.id))
    : products;

  const recentProducts = recentSlugs
    .map((slug) => allKnownProducts.find((p) => p.slug === slug))
    .filter((p): p is ProductDTO => Boolean(p))
    .slice(0, 3);

  const filterTabs: {
    key: FilterBucket;
    label: string;
    icon: typeof LayoutGrid;
  }[] = lockType && defaultType === "MUSHROOM"
    ? [
        { key: "FRESH_MUSHROOM", label: t("freshMushrooms"), icon: Sprout },
        { key: "DRIED_MUSHROOM", label: t("driedMushrooms"), icon: Sun },
      ]
    : [
        { key: "ALL", label: t("all"), icon: LayoutGrid },
        { key: "FRESH_MUSHROOM", label: t("freshMushrooms"), icon: Sprout },
        { key: "DRIED_MUSHROOM", label: t("driedMushrooms"), icon: Sun },
        ...(FEATURES.fisheries
          ? [{ key: "FISH" as const, label: t("freshFish"), icon: Fish }]
          : []),
        { key: "ORGANIC_AGRI", label: t("futureAgri"), icon: Wheat },
      ];

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {(!lockType || defaultType === "MUSHROOM") && (
            <div className="flex flex-wrap items-center gap-2">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setHasInteracted(true);
                    setPage(1);
                    setBucket(tab.key);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    bucket === tab.key
                      ? "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] shadow-sm"
                      : "bg-[var(--ff-bg-soft)] text-[var(--ff-text)] hover:bg-[var(--ff-badge-bg)]"
                  )}
                >
                  <tab.icon className="h-4 w-4" aria-hidden="true" />
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Search, Sort, View Toggle */}
          <div className="flex flex-wrap items-center gap-3 flex-1 xl:justify-end">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ff-text-muted)]" />
              <Input
                value={search}
                onChange={(e) => {
                  setHasInteracted(true);
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchPlaceholder")}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--ff-text-muted)] shrink-0" />
              <select
                value={sort}
                onChange={(e) => {
                  setHasInteracted(true);
                  setPage(1);
                  setSort(
                    e.target.value as
                      | "featured"
                      | "price_asc"
                      | "price_desc"
                      | "newest"
                  );
                }}
                aria-label="Sort products"
                className="h-10 rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] px-3 text-sm font-medium text-[var(--ff-text)] focus:outline-none focus:ring-2 focus:ring-[var(--ff-ring)]"
              >
                <option value="featured">{t("sortFeatured")}</option>
                <option value="price_asc">{t("sortPriceLow")}</option>
                <option value="price_desc">{t("sortPriceHigh")}</option>
                <option value="newest">{t("sortNewest")}</option>
              </select>
            </div>

            {/* Grid / List View Switcher */}
            <div
              className="inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-soft)] p-1"
              role="group"
              aria-label="View layout"
            >
              <button
                type="button"
                onClick={() => updatePrefs({ defaultLayout: "grid" })}
                aria-label={t("gridView")}
                aria-pressed={layout === "grid"}
                className={cn(
                  "rounded-lg p-1.5 cursor-pointer",
                  layout === "grid"
                    ? "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]"
                    : "text-[var(--ff-text-muted)]"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ defaultLayout: "list" })}
                aria-label={t("listView")}
                aria-pressed={layout === "list"}
                className={cn(
                  "rounded-lg p-1.5 cursor-pointer",
                  layout === "list"
                    ? "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]"
                    : "text-[var(--ff-text-muted)]"
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ff-text-muted)] pt-2 border-t border-[var(--ff-border)]">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              {t("showing")} <strong>{displayedProducts.length}</strong> {t("of")}{" "}
              <strong>{total}</strong> {t("products")}
            </span>
            <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--ff-text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => {
                  setHasInteracted(true);
                  setPage(1);
                  setAvailableOnly(e.target.checked);
                }}
                className="h-4 w-4 accent-[var(--ff-primary)]"
              />
              {t("inStockOnly")}
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--ff-text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={wishlistOnly}
                onChange={(e) => setWishlistOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--ff-primary)]"
              />
              <Heart className="h-3.5 w-3.5 text-red-500" />
              {t("wishlistOnly")} ({wishlistIds.length})
            </label>
          </div>

          {loading && (
            <span className="inline-flex items-center gap-1.5 text-[var(--ff-primary)] font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {t("updating")}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Grid or List View */}
      {displayedProducts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-12 text-center space-y-3">
          <p className="font-serif text-xl font-bold">{t("noResults")}</p>
          <p className="text-sm text-[var(--ff-text-muted)]">
            {t("noResultsHint")}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setHasInteracted(true);
              setSearch("");
              setAvailableOnly(false);
              setWishlistOnly(false);
              if (!lockType) setBucket("ALL");
              setPage(1);
            }}
          >
            {t("resetFilters")}
          </Button>
        </div>
      ) : layout === "list" ? (
        <div className="space-y-4">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
              layout="list"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
              layout="grid"
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => {
              setHasInteracted(true);
              setPage((p) => Math.max(1, p - 1));
            }}
          >
            {t("previous")}
          </Button>
          <span className="px-4 text-sm font-semibold">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => {
              setHasInteracted(true);
              setPage((p) => Math.min(totalPages, p + 1));
            }}
          >
            {t("next")}
          </Button>
        </div>
      )}

      {/* Recently Viewed Strip */}
      {recentProducts.length > 0 && (
        <section className="pt-8 border-t border-[var(--ff-border)] space-y-4">
          <h2 className="font-serif text-2xl font-bold">{t("recentlyViewed")}</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}

      <ProductComparisonModal allProducts={allKnownProducts} />
    </div>
  );
}
