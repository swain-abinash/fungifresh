"use client";

import { useTranslations } from "next-intl";
import { Leaf, MessageCircle } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

interface AnnouncementBarProps {
  text: string;
  active: boolean;
  whatsappNumber: string;
}

export function AnnouncementBar({
  text,
  active,
  whatsappNumber,
}: AnnouncementBarProps) {
  const t = useTranslations("nav");
  if (!active || !text) return null;

  return (
    <div className="bg-[var(--ff-footer-bg)] text-[var(--ff-footer-text)] text-xs sm:text-sm py-2 px-4 border-b border-white/10">
      <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <Leaf className="h-3.5 w-3.5 text-[#8CC671] shrink-0" aria-hidden="true" />
          <span>{text}</span>
        </div>
        <a
          href={buildGeneralWhatsAppUrl(whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[#A8DC8F] hover:text-white transition-colors"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("quickOrder")}</span>
        </a>
      </div>
    </div>
  );
}
