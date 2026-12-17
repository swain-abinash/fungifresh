import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import {
  getCompanySettings,
  getProductsCatalog,
  productInclude,
  serializeProduct,
} from "@/lib/queries";
import { localizeProduct } from "@/lib/localize-product";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { where: { isPrimary: true }, take: 1 } },
  });

  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = product.seoTitle || `${product.name} | ShroomBari Agro`;
  const description = product.seoDescription || product.shortDescription;
  const image = product.images[0]?.url || "/images/hero-farm.jpg";

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: image, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [rawProduct, settings, tNav, tDetail] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: productInclude,
    }),
    getCompanySettings(),
    getTranslations("nav"),
    getTranslations("productDetail"),
  ]);

  if (!rawProduct) {
    notFound();
  }

  const product = serializeProduct(rawProduct);
  const localized = localizeProduct(product, locale);
  const related = await getProductsCatalog({
    type: product.productType,
    limit: 4,
  });
  const relatedProducts = related.items
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: localized.name,
          image: product.primaryImage.startsWith("http")
            ? product.primaryImage
            : `${siteUrl}${product.primaryImage}`,
          description: localized.shortDescription,
          brand: {
            "@type": "Brand",
            name: settings.companyName,
          },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.pricePerKg,
            availability: product.isAvailable
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${siteUrl}/products/${product.slug}`,
          },
        }}
      />

      <Breadcrumbs
        items={[
          { label: tNav("products"), href: "/products" },
          { label: localized.name },
        ]}
      />

      <ProductDetailClient
        product={product}
        whatsappNumber={settings.whatsappNumber}
      />

      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-[var(--ff-border)] space-y-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold">
            {tDetail("relatedTitle")} {localized.categoryName}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={settings.whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
