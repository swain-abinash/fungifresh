"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  Droplets,
  Fish,
  GitCompareArrows,
  Heart,
  Layers,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { localizeProduct } from "@/lib/localize-product";
import { useCustomerPreferences } from "@/components/providers/CustomerPreferencesProvider";

export function ProductDetailClient({
  product,
  whatsappNumber,
}: {
  product: ProductDTO;
  whatsappNumber: string;
}) {
  const locale = useLocale();
  const t = useTranslations("productDetail");
  const tCat = useTranslations("catalog");
  const localized = localizeProduct(product, locale);
  const { isWishlisted, toggleWishlist, compareIds, toggleCompare, recordRecentSlug } =
    useCustomerPreferences();

  const isFish = localized.productType === "FISH";
  const minQty = localized.minOrderKg >= 0.5 ? localized.minOrderKg : 0.5;
  const stepQty = isFish ? 1 : 0.5;

  const [activeImage, setActiveImage] = useState(localized.primaryImage);
  const [quantityKg, setQuantityKg] = useState<number>(Math.max(1, minQty));
  const [expectedDelivery, setExpectedDelivery] = useState("Tomorrow Morning");
  const [activeTab, setActiveTab] = useState<"whatsapp" | "direct" | "bulk">(
    "whatsapp"
  );

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    orderNumber?: string;
    whatsappUrl?: string;
  } | null>(null);

  useEffect(() => {
    recordRecentSlug(product.slug);
  }, [product.slug, recordRecentSlug]);

  const wishlisted = isWishlisted(localized.id);
  const compared = compareIds.includes(localized.id);
  const estimatedTotal = Number((quantityKg * localized.pricePerKg).toFixed(2));
  const instantWhatsAppHref = buildWhatsAppUrl({
    productName: localized.name,
    quantityKg,
    expectedDelivery,
    unitPrice: localized.pricePerKg,
    customerName: customerName || undefined,
    notes: notes || undefined,
    whatsappNumber,
  });

  const adjustQuantity = (delta: number) => {
    setQuantityKg((prev) => {
      const next = Number((prev + delta).toFixed(2));
      if (next < minQty) return minQty;
      if (
        activeTab !== "bulk" &&
        localized.stockKg > 0 &&
        next > localized.stockKg
      ) {
        return localized.stockKg;
      }
      return next;
    });
  };

  async function handleWhatsAppTrackedOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName || "WhatsApp Visitor",
          phone: customerPhone,
          email: customerEmail || undefined,
          productId: localized.id,
          requestedProductName: localized.name,
          enquiryType: quantityKg >= 10 ? "BULK_ORDER" : "RETAIL_WHATSAPP",
          quantityKg,
          expectedDelivery,
          message: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not record WhatsApp order");

      setFeedback({
        type: "success",
        text: "Order enquiry saved! Opening WhatsApp with your pre-filled order details.",
        whatsappUrl: data.whatsappUrl,
      });
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDirectOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          customerType: quantityKg >= 10 ? "WHOLESALE" : "RETAIL",
          orderChannel: "WEBSITE",
          notes: `Expected delivery: ${expectedDelivery}. ${notes}`.trim(),
          items: [{ productId: localized.id, quantityKg }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order");

      setFeedback({
        type: "success",
        text: `Order ${data.order.orderNumber} confirmed and farm stock reserved!`,
        orderNumber: data.order.orderNumber,
      });
    } catch (err) {
      setFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBulkEnquiry(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          productId: localized.id,
          requestedProductName: localized.name,
          enquiryType: "WHOLESALE",
          quantityKg,
          expectedDelivery,
          message: notes || "Requesting wholesale/bulk quotation.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit bulk enquiry");

      setFeedback({
        type: "success",
        text: "Bulk / Wholesale enquiry submitted! Our farm desk will contact you shortly.",
        whatsappUrl: data.whatsappUrl,
      });
    } catch (err) {
      setFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Link
        href={isFish ? "/fish" : "/mushrooms"}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ff-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backTo")} {localized.categoryName}
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Product Imagery & Specs */}
        <div className="lg:col-span-6 space-y-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface)] shadow-sm">
            <Image
              src={activeImage}
              alt={localized.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge variant={isFish ? "ocean" : "default"}>
                {isFish ? (
                  <Fish className="h-3.5 w-3.5" />
                ) : (
                  <Sprout className="h-3.5 w-3.5" />
                )}
                {localized.categoryName}
              </Badge>
            </div>
          </div>

          {localized.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {localized.images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.url)}
                  className={cn(
                    "relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer",
                    activeImage === img.url
                      ? "border-[var(--ff-primary)]"
                      : "border-[var(--ff-border)]"
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.altText || localized.name}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Attribute Cards */}
          <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold">
              {isFish
                ? "Aquaculture & Catch Specifications"
                : "Cultivation & Freshness Profile"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {isFish ? (
                <>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Species
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.species || "Freshwater Carp"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Size / Grade
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.sizeOrGrade || "Grade A Fresh"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Catch Date
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatDate(localized.catchDate)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Water Source
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.waterSource || "Aerated Freshwater Pond"}
                    </p>
                  </div>
                  {localized.cleaningOptions && (
                    <div className="sm:col-span-2 rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                      <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                        Available Cuts &amp; Dressing
                      </p>
                      <p className="mt-1 font-semibold">
                        {localized.cleaningOptions}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Mushroom Variety
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.variety || localized.name}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Harvest Date
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatDate(localized.harvestDate)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Growing Method
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.growingMethod || "Organic Vertical Racks"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                    <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                      Shelf Life
                    </p>
                    <p className="mt-1 font-semibold">
                      {localized.shelfLifeDays
                        ? `${localized.shelfLifeDays} days`
                        : "4–6 days refrigerated"}
                    </p>
                  </div>
                  {localized.freshnessInfo && (
                    <div className="sm:col-span-2 rounded-xl bg-[var(--ff-bg-soft)] p-3.5">
                      <p className="text-xs font-semibold text-[var(--ff-secondary)] uppercase">
                        Freshness Assurance
                      </p>
                      <p className="mt-1 font-semibold">
                        {localized.freshnessInfo}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order & WhatsApp Box */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={localized.isAvailable ? "leaf" : "danger"}>
                  {localized.isAvailable
                    ? `${t("inStock")} ${localized.stockKg} kg ${t("available")}`
                    : t("outOfStock")}
                </Badge>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleWishlist(localized.id)}
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        wishlisted && "fill-red-600 text-red-600"
                      )}
                    />
                    {wishlisted ? tCat("removeWishlist") : tCat("saveWishlist")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleCompare(localized.id)}
                  >
                    <GitCompareArrows className="h-4 w-4" />
                    {compared ? tCat("addedCompare") : tCat("addCompare")}
                  </Button>
                </div>
              </div>

              <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
                {localized.name}
              </h1>
              <p className="mt-3 text-[var(--ff-text-muted)] leading-relaxed">
                {localized.description}
              </p>
            </div>

            <div className="flex items-baseline justify-between rounded-2xl bg-[var(--ff-bg-soft)] px-5 py-4 border border-[var(--ff-border)]">
              <div>
                <span className="text-3xl font-extrabold text-[var(--ff-primary)]">
                  {formatINR(localized.pricePerKg)}
                </span>
                <span className="text-sm font-medium text-[var(--ff-text-muted)]">
                  {" "}
                  / {localized.unit}
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--ff-text-muted)]">
                {t("minOrder")} {localized.minOrderKg} kg
              </p>
            </div>

            {/* Qty & Delivery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="qty-input">{t("selectQty")}</Label>
                <div className="flex items-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-1">
                  <button
                    type="button"
                    onClick={() => adjustQuantity(-stepQty)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--ff-bg-soft)] text-[var(--ff-primary)] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="qty-input"
                    type="number"
                    step={stepQty}
                    min={minQty}
                    value={quantityKg}
                    onChange={(e) => {
                      const val = Number.parseFloat(e.target.value);
                      if (!Number.isNaN(val) && val > 0) setQuantityKg(val);
                    }}
                    className="w-full bg-transparent text-center text-base font-bold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => adjustQuantity(stepQty)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--ff-bg-soft)] text-[var(--ff-primary)] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expectedDelivery">{t("expectedDelivery")}</Label>
                <select
                  id="expectedDelivery"
                  value={expectedDelivery}
                  onChange={(e) => setExpectedDelivery(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] px-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--ff-ring)]"
                >
                  <option value="Tomorrow Morning">Tomorrow Morning (6–9 AM)</option>
                  <option value="Tomorrow Evening">Tomorrow Evening (5–8 PM)</option>
                  <option value="Today Evening">Today Evening</option>
                  <option value="This Weekend">This Weekend</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm font-semibold px-1">
              <span>
                {t("estimatedTotal")} ({quantityKg} kg)
              </span>
              <span className="text-lg font-extrabold text-[var(--ff-primary)]">
                {formatINR(estimatedTotal)}
              </span>
            </div>

            <Button
              asChild
              variant="whatsapp"
              size="lg"
              className="w-full"
              disabled={!localized.isAvailable}
            >
              <a
                href={instantWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5" />
                {t("orderWhatsappNow", { qty: quantityKg })}
              </a>
            </Button>

            {/* Tabs */}
            <div className="border-t border-[var(--ff-border)] pt-5 space-y-4">
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--ff-bg-soft)] p-1 border border-[var(--ff-border)]">
                {[
                  { id: "whatsapp" as const, label: t("saveWhatsapp"), icon: MessageCircle },
                  { id: "direct" as const, label: t("directOrder"), icon: ShoppingBag },
                  { id: "bulk" as const, label: t("bulkEnquiry"), icon: Layers },
                ].map((tabItem) => (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tabItem.id);
                      setFeedback(null);
                    }}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-semibold transition-all cursor-pointer",
                      activeTab === tabItem.id
                        ? "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] shadow-sm"
                        : "text-[var(--ff-text-muted)]"
                    )}
                  >
                    <tabItem.icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tabItem.label}</span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={
                  activeTab === "whatsapp"
                    ? handleWhatsAppTrackedOrder
                    : activeTab === "direct"
                      ? handleDirectOrder
                      : handleBulkEnquiry
                }
                className="space-y-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="custName">{t("yourName")}</Label>
                    <Input
                      id="custName"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="custPhone">{t("phoneWhatsapp")}</Label>
                    <Input
                      id="custPhone"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                {activeTab === "direct" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="custAddress">{t("deliveryAddress")}</Label>
                    <Input
                      id="custAddress"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House/Shop no, street, city"
                    />
                  </div>
                )}

                {activeTab === "bulk" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="custEmail">{t("businessEmail")}</Label>
                    <Input
                      id="custEmail"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="procurement@yourbusiness.com"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="orderNotes">{t("notes")}</Label>
                  <Textarea
                    id="orderNotes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[68px]"
                  />
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={cn(
                      "rounded-xl p-3.5 text-sm",
                      feedback.type === "success"
                        ? "bg-[var(--ff-badge-bg)] text-[var(--ff-badge-text)] border border-[var(--ff-primary)]/30"
                        : "bg-red-50 text-red-700 border border-red-200"
                    )}
                  >
                    <p className="font-semibold">{feedback.text}</p>
                    {feedback.whatsappUrl && (
                      <a
                        href={feedback.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 font-bold underline"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Open WhatsApp Message
                      </a>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    submitting ||
                    (activeTab === "direct" && !localized.isAvailable)
                  }
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {activeTab === "whatsapp"
                    ? t("confirmWhatsapp")
                    : activeTab === "direct"
                      ? `${t("placeDirectOrder")} (${formatINR(estimatedTotal)})`
                      : t("submitBulk")}
                </Button>
              </form>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--ff-border)] text-center text-xs text-[var(--ff-text-muted)]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="h-4 w-4 text-[var(--ff-primary)]" />
                <span>Chilled Dispatch</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Droplets className="h-4 w-4 text-[var(--ff-accent-blue)]" />
                <span>Chemical Free</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-[var(--ff-secondary)]" />
                <span>Farm Traceable</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
