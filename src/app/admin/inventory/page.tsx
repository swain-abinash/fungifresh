import { prisma } from "@/lib/prisma";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export default async function AdminInventoryPage() {
  const inventories = await prisma.inventory.findMany({
    include: {
      product: {
        include: { category: true },
      },
    },
    orderBy: [{ stockKg: "asc" }],
  });

  const items = inventories.map((inv) => ({
    id: inv.id,
    productId: inv.productId,
    productName: inv.product.name,
    productType: inv.product.productType,
    categoryName: inv.product.category.name,
    stockKg: Number(inv.stockKg),
    lowStockThresholdKg: Number(inv.lowStockThresholdKg),
    isLowStock: Number(inv.stockKg) <= Number(inv.lowStockThresholdKg),
    harvestDate: inv.harvestDate ? inv.harvestDate.toISOString() : null,
    batchCode: inv.batchCode,
  }));

  return <AdminInventoryClient initialItems={items} />;
}
