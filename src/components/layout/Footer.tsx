"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { CompanySettingDTO } from "@/types";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { FEATURES } from "@/lib/features";

export function Footer({ settings }: { settings: CompanySettingDTO }) {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");

  return (
    <footer className="bg-[var(--ff-footer-bg)] text-[var(--ff-footer-text)] border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 overflow-hidden rounded-full ring-1 ring-white/25 shadow-md shrink-0">
                <Image
                  src="/images/shroombari-logo.png"
                  alt={settings.companyName}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-white leading-tight">
                  {tBrand("name")}
                </h3>
                <p className="text-xs text-[#A8DC8F] font-medium">
                  {tBrand("tagline")}
                </p>
              </div>
            </div>
            <p className="text-sm text-white/80 leading-relaxed">{t("mission")}</p>
          </div>

          {/* Divisions */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#A8DC8F] mb-4">
              {t("divisions")}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/mushrooms" className="hover:text-white transition-colors">
                  {tNav("mushrooms")}
                </Link>
              </li>
              {FEATURES.fisheries && (
                <li>
                  <Link href="/fish" className="hover:text-white transition-colors">
                    {tNav("fish")}
                  </Link>
                </li>
              )}
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  {tNav("products")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {tNav("about")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#A8DC8F] mb-4">
              {t("company")}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {tNav("contact")}
                </Link>
              </li>
              <li>
                <NextLink href="/login" className="hover:text-white transition-colors">
                  {tNav("admin")}
                </NextLink>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-sm text-white/85">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#A8DC8F] mb-4">
              {t("reachDesk")}
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#A8DC8F] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#A8DC8F] shrink-0" />
              <span>{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#A8DC8F] shrink-0" />
              <span>{settings.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-[#A8DC8F] shrink-0" />
              <span>{settings.businessHours}</span>
            </div>
            <a
              href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-[#4D9A2A] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              {t("chatWhatsapp")}
            </a>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <p>
            © {new Date().getFullYear()} {tBrand("name")} {t("rights")}
          </p>
          <p>{t("pillars")}</p>
        </div>
      </div>
    </footer>
  );
}
