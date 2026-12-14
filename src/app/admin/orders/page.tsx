import { prisma } from "@/lib/prisma";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export default async function AdminOrdersPage() {
  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      include: {
        customer: true,
        items: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { isAvailable: true },
      include: { inventory: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminOrdersClient
      initialOrders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        orderChannel: o.orderChannel,
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        totalAmount: Number(o.totalAmount),
        deliveryAddress: o.deliveryAddress,
        notes: o.notes,
        createdAt: o.createdAt.toISOString(),
        customer: {
          id: o.customer.id,
          name: o.customer.name,
          phone: o.customer.phone,
          email: o.customer.email,
          customerType: o.customer.customerType,
        },
        items: o.items.map((i) => ({
          id: i.id,
          productId: i.productId,
          productNameSnapshot: i.productNameSnapshot,
          unitPriceSnapshot: Number(i.unitPriceSnapshot),
          quantityKg: Number(i.quantityKg),
          lineTotal: Number(i.lineTotal),
        })),
      }))}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        pricePerKg: Number(p.pricePerKg),
        stockKg: Number(p.inventory?.stockKg ?? 0),
      }))}
    />
  );
}
