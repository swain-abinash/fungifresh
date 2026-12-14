import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCompanySettings } from "@/lib/queries";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContactFormsClient } from "@/components/contact/ContactFormsClient";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us & Wholesale Supply",
  description:
    "Reach FungiFresh Agro Pvt. Ltd. for retail mushroom & fresh fish orders, WhatsApp dispatch, and wholesale HORECA supply contracts.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, tNav] = await Promise.all([
    getCompanySettings(),
    getTranslations("nav"),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Breadcrumbs items={[{ label: tNav("contact") }]} />

      <div className="max-w-2xl space-y-3">
        <Badge variant="leaf">Farm Desk &amp; B2B Supply</Badge>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold">
          {tNav("contact")}
        </h1>
        <p className="text-[var(--ff-text-muted)]">
          Have a question about today&apos;s harvest, delivery slots, or bulk
          restaurant pricing? Reach us directly or send an enquiry below.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5 space-y-2">
          <Phone className="h-5 w-5 text-[var(--ff-primary)]" />
          <p className="text-xs font-bold uppercase text-[var(--ff-secondary)]">
            Phone
          </p>
          <p className="font-semibold">{settings.phone}</p>
        </div>
        <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5 space-y-2">
          <Mail className="h-5 w-5 text-[var(--ff-primary)]" />
          <p className="text-xs font-bold uppercase text-[var(--ff-secondary)]">
            Email
          </p>
          <p className="font-semibold break-all">{settings.email}</p>
        </div>
        <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5 space-y-2">
          <Clock className="h-5 w-5 text-[var(--ff-primary)]" />
          <p className="text-xs font-bold uppercase text-[var(--ff-secondary)]">
            Dispatch Hours
          </p>
          <p className="font-semibold">{settings.businessHours}</p>
        </div>
        <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] p-5 space-y-2">
          <MessageCircle className="h-5 w-5 text-[#A8DC8F]" />
          <p className="text-xs font-bold uppercase text-[#A8DC8F]">
            Instant WhatsApp
          </p>
          <Button asChild variant="whatsapp" size="sm" className="w-full mt-1">
            <a
              href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat Now
            </a>
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--ff-border)] bg-[var(--ff-surface)] p-5 flex items-start gap-3">
        <MapPin className="h-5 w-5 text-[var(--ff-primary)] shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Farm &amp; Aquaculture Facility</p>
          <p className="text-sm text-[var(--ff-text-muted)]">
            {settings.address}
          </p>
        </div>
      </div>

      <ContactFormsClient whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
