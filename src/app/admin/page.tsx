import { prisma } from "@/lib/prisma";
import {
  DashboardOverviewClient,
  type AnalyticsPayload,
} from "@/components/admin/DashboardOverviewClient";

export default async function AdminOverviewPage() {
  const [
    totalProducts,
    totalOrders,
    totalCustomers,
    newEnquiries,
    unreadMessages,
    orders,
    inventories,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.customer.count(),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.order.findMany({
      include: {
        customer: { select: { name: true, phone: true } },
        items: { include: { product: { select: { productType: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.inventory.findMany({
      include: {
        product: {
          select: { id: true, name: true, slug: true, productType: true },
        },
      },
    }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = activeOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount),
    0
  );

  const lowStockProducts = inventories
    .filter((inv) => Number(inv.stockKg) <= Number(inv.lowStockThresholdKg))
    .map((inv) => ({
      productId: inv.product.id,
      name: inv.product.name,
      slug: inv.product.slug,
      productType: inv.product.productType,
      stockKg: Number(inv.stockKg),
      lowStockThresholdKg: Number(inv.lowStockThresholdKg),
    }));

  const dayMap = new Map<
    string,
    { date: string; mushroomRevenue: number; fishRevenue: number; total: number }
  >();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, {
      date: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      mushroomRevenue: 0,
      fishRevenue: 0,
      total: 0,
    });
  }

  let mushroomTotalRevenue = 0;
  let fishTotalRevenue = 0;

  for (const order of activeOrders) {
    const dayKey = order.createdAt.toISOString().slice(0, 10);
    const bucket = dayMap.get(dayKey);
    for (const item of order.items) {
      const amount = Number(item.lineTotal);
      if (item.product.productType === "MUSHROOM") {
        mushroomTotalRevenue += amount;
        if (bucket) bucket.mushroomRevenue += amount;
      } else if (item.product.productType === "FISH") {
        fishTotalRevenue += amount;
        if (bucket) bucket.fishRevenue += amount;
      }
      if (bucket) bucket.total += amount;
    }
  }

  const payload: AnalyticsPayload = {
    kpis: {
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue,
      lowStockCount: lowStockProducts.length,
      newEnquiries,
      unreadMessages,
      mushroomTotalRevenue,
      fishTotalRevenue,
    },
    lowStockProducts,
    recentOrders: orders.slice(0, 6).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customer.name,
      customerPhone: o.customer.phone,
      status: o.status,
      orderChannel: o.orderChannel,
      totalAmount: Number(o.totalAmount),
      itemCount: o.items.length,
      createdAt: o.createdAt.toISOString(),
    })),
    salesChart: Array.from(dayMap.values()),
  };

  return <DashboardOverviewClient data={payload} />;
}
