import { prisma } from "@/lib/prisma";
import { getProductsCatalog } from "@/lib/queries";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export default async function AdminProductsPage() {
  const [catalog, categories] = await Promise.all([
    getProductsCatalog({ type: "ALL", limit: 100, includeDisabledDivisions: true }),
    prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
  ]);

  return (
    <AdminProductsClient
      initialProducts={catalog.items}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
      }))}
    />
  );
}
