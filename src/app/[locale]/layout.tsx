import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const titles: Record<string, string> = {
    en: "ShroomBari Agro Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    hi: "श्रूमबाड़ी एग्रो प्रा. लि. | खेत से थाली तक ताज़गी",
    or: "ଶ୍ରୁମବାଡ଼ି ଆଗ୍ରୋ ପ୍ରା. ଲି. | କ୍ଷେତରୁ ଥାଳି ପର୍ଯ୍ୟନ୍ତ ତାଜାପଣ",
  };
  const descriptions: Record<string, string> = {
    en: "Farm-fresh organic mushrooms, dried mushrooms, and agro produce harvested daily by ShroomBari Agro Pvt. Ltd.",
    hi: "श्रूमबाड़ी एग्रो प्रा. लि. द्वारा उगाए गए ताज़े व सूखे मशरूम और कृषि उत्पाद।",
    or: "ଶ୍ରୁମବାଡ଼ି ଆଗ୍ରୋ ପ୍ରା. ଲି. ଦ୍ୱାରା ଉତ୍ପାଦିତ ତାଜା ଓ ଶୁଖିଲା ଛତୁ ଏବଂ କୃଷି ସାମଗ୍ରୀ।",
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
