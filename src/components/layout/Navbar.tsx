"use client";

import { useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { useTranslations } from "next-intl";
import {
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  Settings2,
  Heart,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useCustomerPreferences } from "@/components/providers/CustomerPreferencesProvider";
import { cn } from "@/lib/utils";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { FEATURES } from "@/lib/features";

export function Navbar({
  companyName,
  whatsappNumber,
}: {
  companyName: string;
  whatsappNumber: string;
}) {
  const t = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { setPreferencesOpen, wishlistIds } = useCustomerPreferences();

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/mushrooms", label: t("mushrooms") },
    ...(FEATURES.fisheries ? [{ href: "/fish", label: t("fish") }] : []),
    { href: "/products", label: t("products") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <>
      <a href="#main-content" className="sr-skip-link">
        {t("skipToContent")}
      </a>

      <header className="sticky top-0 z-40 w-full border-b border-[var(--ff-border)] bg-[var(--ff-header-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Official Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative h-11 w-11 overflow-hidden rounded-full bg-white shadow-sm shrink-0">
              <Image
                src="/images/fungifresh-mark.png"
                alt={companyName}
                fill
                priority
                unoptimized
                sizes="44px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[var(--ff-primary)] leading-none">
                {tBrand("shortName")}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ff-secondary)] mt-0.5">
                Agro Pvt. Ltd.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-[var(--ff-badge-bg)] text-[var(--ff-badge-text)]"
                      : "text-[var(--ff-text)] hover:bg-[var(--ff-bg-soft)] hover:text-[var(--ff-primary)]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <LanguageSwitcher compact />

            <Link
              href="/products"
              aria-label={`${t("wishlist")} (${wishlistIds.length})`}
              title={`${t("wishlist")} (${wishlistIds.length})`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-text)] hover:border-[var(--ff-primary)] transition-colors"
            >
              <Heart className="h-4 w-4 text-red-500" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setPreferencesOpen(true)}
              aria-label={t("preferences")}
              title={t("preferences")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] hover:bg-[var(--ff-bg-soft)] transition-colors cursor-pointer"
            >
              <Settings2 className="h-4 w-4" />
            </button>

            <Button asChild variant="outline" size="sm">
              <NextLink href="/admin">
                <ShieldCheck className="h-4 w-4" />
                {t("admin")}
              </NextLink>
            </Button>

            <Button asChild variant="whatsapp" size="sm">
              <a
                href={buildGeneralWhatsAppUrl(whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                {t("whatsappOrder")}
              </a>
            </Button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setPreferencesOpen(true)}
              aria-label={t("preferences")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] cursor-pointer"
            >
              <Settings2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[var(--ff-border)] bg-[var(--ff-bg)] px-4 py-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--ff-border)]">
              <span className="text-xs font-bold uppercase text-[var(--ff-text-muted)]">
                Language / भाषा / ଭାଷା
              </span>
              <LanguageSwitcher />
            </div>

            <nav className="space-y-1" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]"
                        : "text-[var(--ff-text)] hover:bg-[var(--ff-bg-soft)]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 flex flex-col gap-2">
              <Button asChild variant="whatsapp" className="w-full">
                <a
                  href={buildGeneralWhatsAppUrl(whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("whatsappOrder")}
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <NextLink href="/admin" onClick={() => setMobileOpen(false)}>
                  <ShieldCheck className="h-4 w-4" />
                  {t("admin")}
                </NextLink>
              </Button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
