import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCompanySettings, getProductsCatalog } from "@/lib/queries";
import { HomepageSections } from "@/components/home/HomepageSections";
import { JsonLd } from "@/components/shared/JsonLd";
import { FEATURES } from "@/lib/features";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, featured, tFaq] = await Promise.all([
    getCompanySettings(),
    getProductsCatalog({ featuredOnly: true, limit: 9 }),
    getTranslations("faq"),
  ]);

  const faqItems = (tFaq.raw("items") as { q: string; a: string }[]) || [];
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": ["LocalBusiness", "Store"],
          name: settings.companyName,
          url: siteUrl,
          logo: `${siteUrl}/images/shroombari-logo.png`,
          image: `${siteUrl}/images/hero-farm.jpg`,
          description: FEATURES.fisheries
            ? "Farm-to-table organic mushroom cultivation and sustainable freshwater fish farming in Odisha."
            : "Farm-to-table organic Odisha Palachatu, Button, Oyster, Shiitake, Milky, Lion's Mane & Sun-Dried Mushrooms cultivated at Kalajhari Rd, Dhaua, Odisha.",
          telephone: settings.phone,
          email: settings.email,
          openingHours: "Mo-Su 06:00-20:00",
          priceRange: "₹₹",
          areaServed: ["Dhaua", "Bhubaneswar", "Cuttack", "Odisha", "India"],
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
            addressLocality: "Dhaua",
            addressRegion: "Odisha",
            addressCountry: "IN",
          },
        }}
      />
      {faqItems.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.a,
              },
            })),
          }}
        />
      )}
      <HomepageSections
        featuredProducts={featured.items}
        settings={settings}
      />
    </>
  );
}
