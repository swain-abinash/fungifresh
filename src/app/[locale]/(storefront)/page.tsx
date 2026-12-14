import { setRequestLocale } from "next-intl/server";
import { getCompanySettings, getProductsCatalog } from "@/lib/queries";
import { HomepageSections } from "@/components/home/HomepageSections";
import { JsonLd } from "@/components/shared/JsonLd";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [settings, featured] = await Promise.all([
    getCompanySettings(),
    getProductsCatalog({ featuredOnly: true, limit: 9 }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: settings.companyName,
          url: siteUrl,
          description:
            "Farm-to-table organic mushroom cultivation and sustainable freshwater fish farming.",
          telephone: settings.phone,
          email: settings.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
          },
        }}
      />
      <HomepageSections
        featuredProducts={featured.items}
        settings={settings}
      />
    </>
  );
}
