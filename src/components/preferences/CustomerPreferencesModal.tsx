"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Check,
  Eye,
  Globe,
  LayoutGrid,
  List,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Type,
  X,
} from "lucide-react";
import {
  useCustomerPreferences,
  type BrandTheme,
  type InterfaceMode,
  type TextSpacing,
} from "@/components/providers/CustomerPreferencesProvider";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PrefTab = "appearance" | "language" | "typography" | "accessibility" | "browsing";

const THEME_OPTIONS: {
  id: BrandTheme;
  colors: [string, string, string];
}[] = [
  { id: "forest", colors: ["#14532D", "#4D9A2A", "#0B63A7"] },
  { id: "leaf", colors: ["#256D2C", "#68B937", "#E59A1A"] },
  { id: "ocean", colors: ["#0B63A7", "#0284C7", "#228B5D"] },
  { id: "cream", colors: ["#5D432C", "#4D9A2A", "#FAF5E8"] },
];

const LOCALES: { code: AppLocale; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ" },
];

export function CustomerPreferencesModal() {
  const t = useTranslations("preferences");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const {
    prefs,
    updatePrefs,
    resetPrefs,
    increaseFont,
    decreaseFont,
    resetFont,
    preferencesOpen,
    setPreferencesOpen,
    wishlistIds,
  } = useCustomerPreferences();

  const [tab, setTab] = useState<PrefTab>("appearance");

  useEffect(() => {
    if (!preferencesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreferencesOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preferencesOpen, setPreferencesOpen]);

  if (!preferencesOpen) return null;

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preferences-modal-title"
      onClick={() => setPreferencesOpen(false)}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--ff-border)] px-6 py-5">
          <div>
            <h2
              id="preferences-modal-title"
              className="font-serif text-2xl font-bold text-[var(--ff-text)]"
            >
              {t("title")}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ff-text-muted)]">
              {t("subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPreferencesOpen(false)}
            aria-label={t("close")}
            className="rounded-xl p-2 text-[var(--ff-text-muted)] hover:bg-[var(--ff-bg-soft)] hover:text-[var(--ff-text)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Underline Tabs */}
        <div
          className="flex gap-1 overflow-x-auto border-b border-[var(--ff-border)] px-6 pt-2"
          role="tablist"
        >
          {(
            [
              { id: "appearance" as const, icon: Palette, label: t("tabs.appearance") },
              { id: "language" as const, icon: Globe, label: t("tabs.language") },
              { id: "typography" as const, icon: Type, label: t("tabs.typography") },
              { id: "accessibility" as const, icon: Eye, label: t("tabs.accessibility") },
              { id: "browsing" as const, icon: SlidersHorizontal, label: t("tabs.browsing") },
            ]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 border-b-2 px-3.5 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "border-[var(--ff-primary)] text-[var(--ff-primary)]"
                    : "border-transparent text-[var(--ff-text-muted)] hover:text-[var(--ff-text)]"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-6 space-y-6">
          {tab === "appearance" && (
            <>
              {/* Interface Mode Visual Preview Cards */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-bold">{t("modeHeading")}</h3>
                  <p className="text-xs text-[var(--ff-text-muted)]">
                    {t("modeDesc")}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {(
                    [
                      { id: "system" as InterfaceMode, label: t("system"), icon: Monitor },
                      { id: "light" as InterfaceMode, label: t("light"), icon: Sun },
                      { id: "dark" as InterfaceMode, label: t("dark"), icon: Moon },
                    ]
                  ).map((m) => {
                    const active = prefs.mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updatePrefs({ mode: m.id })}
                        className={cn(
                          "relative rounded-2xl border-2 p-2.5 text-left transition-all cursor-pointer",
                          active
                            ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)]"
                            : "border-[var(--ff-border)] hover:border-[var(--ff-primary)]/50"
                        )}
                      >
                        {active && (
                          <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ff-primary)] text-white shadow">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                        {/* Mini UI Preview */}
                        <div className="h-20 w-full overflow-hidden rounded-xl border border-[var(--ff-border)] flex">
                          {m.id === "system" ? (
                            <>
                              <div className="w-1/2 bg-[#FAF8F0] p-2 space-y-1.5">
                                <div className="flex gap-1">
                                  <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                </div>
                                <div className="h-2 w-10 rounded bg-[#14532D]/30" />
                                <div className="h-5 w-full rounded bg-white border border-[#DFDBC7]" />
                              </div>
                              <div className="w-1/2 bg-[#0F1B14] p-2 space-y-1.5">
                                <div className="h-2 w-8 rounded bg-[#4D9A2A]/60 mt-3" />
                                <div className="h-5 w-full rounded bg-[#182B20]" />
                              </div>
                            </>
                          ) : m.id === "light" ? (
                            <div className="w-full bg-[#FAF8F0] p-2.5 space-y-2">
                              <div className="flex gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                              </div>
                              <div className="h-2 w-16 rounded bg-[#14532D]/30" />
                              <div className="h-6 w-full rounded bg-white border border-[#DFDBC7]" />
                            </div>
                          ) : (
                            <div className="w-full bg-[#0E1812] p-2.5 space-y-2">
                              <div className="flex gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                              </div>
                              <div className="h-2 w-16 rounded bg-[#4D9A2A]/60" />
                              <div className="h-6 w-full rounded bg-[#1A2D22]" />
                            </div>
                          )}
                        </div>
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold">
                          <m.icon className="h-3.5 w-3.5 text-[var(--ff-primary)]" />
                          <span>{m.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brand Color Themes */}
              <div className="space-y-3 pt-2 border-t border-[var(--ff-border)]">
                <div>
                  <h3 className="text-sm font-bold">{t("themeHeading")}</h3>
                  <p className="text-xs text-[var(--ff-text-muted)]">
                    {t("themeDesc")}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {THEME_OPTIONS.map((th) => {
                    const active = prefs.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => updatePrefs({ theme: th.id })}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition-all cursor-pointer",
                          active
                            ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)]"
                            : "border-[var(--ff-border)] hover:border-[var(--ff-primary)]/40"
                        )}
                      >
                        <div className="space-y-1">
                          <p className="text-xs sm:text-sm font-bold">
                            {t(`themes.${th.id}`)}
                          </p>
                          <div className="flex items-center gap-1.5">
                            {th.colors.map((hex) => (
                              <span
                                key={hex}
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                        {active && (
                          <Check className="h-4 w-4 text-[var(--ff-primary)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === "language" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold">{t("languageHeading")}</h3>
                <p className="text-xs text-[var(--ff-text-muted)]">
                  {t("languageDesc")}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {LOCALES.map((loc) => {
                  const active = locale === loc.code;
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => switchLocale(loc.code)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left cursor-pointer transition-all",
                        active
                          ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)]"
                          : "border-[var(--ff-border)] hover:border-[var(--ff-primary)]/50"
                      )}
                    >
                      <div>
                        <p className="text-base font-bold">{loc.native}</p>
                        <p className="text-xs text-[var(--ff-text-muted)]">
                          {loc.label}
                        </p>
                      </div>
                      {active && (
                        <Check className="h-4 w-4 text-[var(--ff-primary)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "typography" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{t("fontSizeHeading")}</h3>
                  <span className="text-xs font-mono font-bold text-[var(--ff-primary)]">
                    {Math.round(prefs.fontScale * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={decreaseFont}
                    disabled={prefs.fontScale <= 0.875}
                  >
                    {t("decreaseFont")}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetFont}>
                    {t("resetFont")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={increaseFont}
                    disabled={prefs.fontScale >= 1.25}
                  >
                    {t("increaseFont")}
                  </Button>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[var(--ff-border)]">
                <h3 className="text-sm font-bold">{t("spacingHeading")}</h3>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: "normal" as TextSpacing, label: t("spacingNormal") },
                      {
                        id: "comfortable" as TextSpacing,
                        label: t("spacingComfortable"),
                      },
                      { id: "wide" as TextSpacing, label: t("spacingWide") },
                    ]
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => updatePrefs({ textSpacing: sp.id })}
                      className={cn(
                        "rounded-xl border-2 py-2.5 px-3 text-xs font-bold cursor-pointer",
                        prefs.textSpacing === sp.id
                          ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)] text-[var(--ff-primary)]"
                          : "border-[var(--ff-border)]"
                      )}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--ff-border)] p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-bold">{t("readableFont")}</p>
                  <p className="text-xs text-[var(--ff-text-muted)]">
                    {t("readableFontDesc")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.readableFont}
                  onChange={(e) =>
                    updatePrefs({ readableFont: e.target.checked })
                  }
                  className="h-5 w-5 accent-[var(--ff-primary)]"
                />
              </label>
            </div>
          )}

          {tab === "accessibility" && (
            <div className="space-y-4">
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--ff-border)] p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-bold">{t("highContrast")}</p>
                  <p className="text-xs text-[var(--ff-text-muted)]">
                    {t("highContrastDesc")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.highContrast}
                  onChange={(e) =>
                    updatePrefs({ highContrast: e.target.checked })
                  }
                  className="h-5 w-5 accent-[var(--ff-primary)]"
                />
              </label>

              <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--ff-border)] p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-bold">{t("reducedMotion")}</p>
                  <p className="text-xs text-[var(--ff-text-muted)]">
                    {t("reducedMotionDesc")}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.reducedMotion}
                  onChange={(e) =>
                    updatePrefs({ reducedMotion: e.target.checked })
                  }
                  className="h-5 w-5 accent-[var(--ff-primary)]"
                />
              </label>
            </div>
          )}

          {tab === "browsing" && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold">{t("defaultLayout")}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updatePrefs({ defaultLayout: "grid" })}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-bold cursor-pointer",
                      prefs.defaultLayout === "grid"
                        ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)] text-[var(--ff-primary)]"
                        : "border-[var(--ff-border)]"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePrefs({ defaultLayout: "list" })}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-bold cursor-pointer",
                      prefs.defaultLayout === "list"
                        ? "border-[var(--ff-primary)] bg-[var(--ff-bg-soft)] text-[var(--ff-primary)]"
                        : "border-[var(--ff-border)]"
                    )}
                  >
                    <List className="h-4 w-4" />
                    List
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--ff-bg-soft)] p-4 text-xs text-[var(--ff-text-muted)]">
                Saved Wishlist Items: <strong>{wishlistIds.length}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--ff-border)] px-6 py-4">
          <Button type="button" variant="ghost" size="sm" onClick={resetPrefs}>
            <RotateCcw className="h-4 w-4" />
            {t("resetAll")}
          </Button>
          <Button type="button" onClick={() => setPreferencesOpen(false)}>
            {t("close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
