import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const titles: Record<string, string> = {
    en: "FungiFresh Agro Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    hi: "फंगीफ्रेश एग्रो प्रा. लि. | खेत से थाली तक ताज़गी",
    or: "ଫଙ୍ଗିଫ୍ରେଶ୍ ଆଗ୍ରୋ ପ୍ରା. ଲି. | କ୍ଷେତରୁ ଥାଳି ପର୍ଯ୍ୟନ୍ତ ତାଜାପଣ",
  };
  const descriptions: Record<string, string> = {
    en: "Farm-fresh organic mushrooms, dried mushrooms, and chemical-free freshwater fish harvested daily by FungiFresh Agro Pvt. Ltd.",
    hi: "फंगीफ्रेश एग्रो प्रा. लि. द्वारा उगाए गए ताज़े व सूखे मशरूम और स्वच्छ मीठे पानी की मछली।",
    or: "ଫଙ୍ଗିଫ୍ରେଶ୍ ଆଗ୍ରୋ ପ୍ରା. ଲି. ଦ୍ୱାରା ଉତ୍ପାଦିତ ତାଜା ଓ ଶୁଖିଲା ଛତୁ ଏବଂ ସ୍ୱଚ୍ଛ ମଧୁର ଜଳ ମାଛ।",
  };

  return {
    title: titles[locale] ?? titles.en,
    description: descriptions[locale] ?? descriptions.en,
    alternates: {
      languages: {
        en: "/",
        hi: "/hi",
        or: "/or",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
