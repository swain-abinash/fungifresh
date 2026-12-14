"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { GitCompareArrows, X } from "lucide-react";
import type { ProductDTO } from "@/types";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { formatDate, formatINR } from "@/lib/utils";
import { localizeProduct } from "@/lib/localize-product";
import { useCustomerPreferences } from "@/components/providers/CustomerPreferencesProvider";

export function ProductComparisonModal({
  allProducts,
}: {
  allProducts: ProductDTO[];
}) {
  const locale = useLocale();
  const t = useTranslations("catalog");
  const { compareIds, toggleCompare, clearCompare } = useCustomerPreferences();
  const [open, setOpen] = useState(false);

  const selected = allProducts
    .filter((p) => compareIds.includes(p.id))
    .map((p) => localizeProduct(p, locale));

  if (selected.length === 0) return null;

  return (
    <>
      {/* Sticky Compare Bar */}
      <div className="fixed bottom-5 left-5 z-40 max-w-md rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-3.5 shadow-2xl flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--ff-primary)]">
          <GitCompareArrows className="h-4 w-4" />
          <span>
            {t("compareBarTitle")} ({selected.length}/3)
          </span>
        </div>
        <div className="flex -space-x-2">
          {selected.map((p) => (
            <div
              key={p.id}
              className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-[var(--ff-surface)]"
              title={p.name}
            >
              <Image
                src={p.primaryImage}
                alt={p.name}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          <Button size="sm" onClick={() => setOpen(true)}>
            {t("compareNow")}
          </Button>
          <Button size="sm" variant="ghost" onClick={clearCompare}>
            {t("clearCompare")}
          </Button>
        </div>
      </div>

      {/* Comparison Dialog */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("compareModalTitle")}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] overflow-auto rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--ff-border)] pb-3">
              <h2 className="font-serif text-2xl font-bold">
                {t("compareModalTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close comparison"
                className="rounded-xl p-2 hover:bg-[var(--ff-bg-soft)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--ff-border)]">
                    <th className="py-3 pr-4 text-left text-xs uppercase text-[var(--ff-text-muted)]">
                      {t("attribute")}
                    </th>
                    {selected.map((item) => (
                      <th key={item.id} className="py-3 px-3 text-left min-w-[180px]">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setOpen(false)}
                            className="font-bold text-[var(--ff-primary)] hover:underline"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-xs text-[var(--ff-text-muted)] hover:text-red-600 cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ff-border)]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("pricePerKg")}</td>
                    {selected.map((item) => (
                      <td
                        key={item.id}
                        className="py-3 px-3 font-extrabold text-[var(--ff-primary)]"
                      >
                        {formatINR(item.pricePerKg)} / kg
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("category")}</td>
                    {selected.map((item) => (
                      <td key={item.id} className="py-3 px-3">
                        {item.categoryName}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("stock")}</td>
                    {selected.map((item) => (
                      <td key={item.id} className="py-3 px-3">
                        {item.stockKg} kg
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("varietySpecies")}</td>
                    {selected.map((item) => (
                      <td key={item.id} className="py-3 px-3">
                        {item.species || item.variety || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("freshnessGrade")}</td>
                    {selected.map((item) => (
                      <td key={item.id} className="py-3 px-3 text-xs">
                        {item.sizeOrGrade || item.freshnessInfo || "Farm Grade A"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold">{t("harvestDate")}</td>
                    {selected.map((item) => (
                      <td key={item.id} className="py-3 px-3 text-xs">
                        {formatDate(item.catchDate || item.harvestDate)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
