"use client";

import { useLocale } from "next-intl";
import { Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

const LANGUAGES: { code: AppLocale; short: string; label: string }[] = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "हिं", label: "हिन्दी" },
  { code: "or", short: "ଓଡ଼ି", label: "ଓଡ଼ିଆ" },
];

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe className="h-4 w-4 text-[var(--ff-primary)] shrink-0" aria-hidden="true" />
      <label htmlFor={compact ? "lang-select-compact" : "lang-select-full"} className="sr-only">
        Select language
      </label>
      <select
        id={compact ? "lang-select-compact" : "lang-select-full"}
        value={locale}
        onChange={(e) =>
          router.replace(pathname, { locale: e.target.value as AppLocale })
        }
        aria-label="Language selector"
        className="h-9 rounded-xl border border-[var(--ff-border)] bg-[var(--ff-surface)] px-2.5 text-xs font-bold text-[var(--ff-text)] focus:outline-none focus:ring-2 focus:ring-[var(--ff-ring)] cursor-pointer"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {compact ? `${l.short} · ${l.label}` : l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
