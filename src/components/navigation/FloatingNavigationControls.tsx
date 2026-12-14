"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, MessageCircle } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingNavigationControls({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const t = useTranslations("navigation");
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 260);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5"
      aria-label="Quick page navigation and WhatsApp controls"
    >
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={t("backToTop")}
          title={t("backToTop")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] shadow-md hover:bg-[var(--ff-bg-soft)] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={() =>
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
          })
        }
        aria-label={t("scrollToBottom")}
        title={t("scrollToBottom")}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] shadow-md hover:bg-[var(--ff-bg-soft)] transition-transform hover:translate-y-0.5 cursor-pointer"
      >
        <ArrowDown className="h-4 w-4" />
      </button>

      <a
        href={buildGeneralWhatsAppUrl(whatsappNumber)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("whatsappFloat")}
        title={t("whatsappFloat")}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-[#1F8B4C] text-white shadow-xl hover:bg-[#18703D] transition-transform hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
