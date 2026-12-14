"use client";

import { useState } from "react";
import { Eye, Loader2, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatDate, formatINR } from "@/lib/utils";

export interface AdminOrderDTO {
  id: string;
  orderNumber: string;
  status: string;
  orderChannel: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  deliveryAddress: string | null;
  notes: string | null;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    customerType: string;
  };
  items: {
    id: string;
    productId: string;
    productNameSnapshot: string;
    unitPriceSnapshot: number;
    quantityKg: number;
    lineTotal: number;
  }[];
}

interface ProductOption {
  id: string;
  name: string;
  pricePerKg: number;
  stockKg: number;
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
] as const;

export function AdminOrdersClient({
  initialOrders,
  products,
}: {
  initialOrders: AdminOrderDTO[];
  products: ProductOption[];
}) {
  const [orders, setOrders] = useState<AdminOrderDTO[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDTO | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Manual order modal
  const [createOpen, setCreateOpen] = useState(false);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [custType, setCustType] = useState<"RETAIL" | "WHOLESALE">("RETAIL");
  const [channel, setChannel] = useState<"WHATSAPP" | "ADMIN" | "WEBSITE">("WHATSAPP");
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || "");
  const [qtyKg, setQtyKg] = useState("2");
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  async function changeStatus(orderId: string, status: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status update failed");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: data.order.status } : o
        )
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, status: data.order.status } : null
        );
      }
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateErr(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: custName,
          customerPhone: custPhone,
          deliveryAddress: custAddress,
          customerType: custType,
          orderChannel: channel,
          items: [{ productId: selectedProdId, quantityKg: Number(qtyKg) }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create order");

      setOrders((prev) => [data.order, ...prev]);
      setCreateOpen(false);
      setCustName("");
      setCustPhone("");
      setCustAddress("");
    } catch (err) {
      setCreateErr((err as Error).message);
    } finally {
      setCreating(false);
    }
  }

  const visibleOrders = orders.filter(
    (o) => statusFilter === "ALL" || o.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#18241C]">
            Order Management
          </h1>
          <p className="text-sm text-[#53665A]">
            Confirm orders, track dispatch status, and preserve historical item
            price snapshots. Cancelling restores kg stock automatically.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Record New Order
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              statusFilter === s
                ? "bg-[#245C3A] text-white"
                : "bg-white border border-[#E2DEC9] text-[#53665A]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2DEC9] bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#FAF8F0] border-b border-[#E2DEC9] text-left text-xs uppercase text-[#53665A]">
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Channel</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE0]">
              {visibleOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F0]/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#245C3A]">
                    {order.orderNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#18241C]">
                      {order.customer.name}
                    </p>
                    <p className="text-xs text-[#53665A]">
                      {order.customer.phone}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="outline">{order.orderChannel}</Badge>
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-[#18241C]">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => changeStatus(order.id, e.target.value)}
                      className="rounded-lg border border-[#D8D3BC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#18241C]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#53665A]">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Items ({order.items.length})
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFECE0] pb-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#18241C]">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#53665A]">
                  {selectedOrder.customer.name} · {selectedOrder.customer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedOrder.deliveryAddress && (
              <div className="rounded-xl bg-[#FAF8F0] p-3 text-xs text-[#53665A]">
                <strong className="text-[#18241C]">Delivery Address:</strong>{" "}
                {selectedOrder.deliveryAddress}
              </div>
            )}

            <div className="space-y-2">
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[#EFECE0] p-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#18241C]">
                      {item.productNameSnapshot}
                    </p>
                    <p className="text-xs text-[#53665A]">
                      {item.quantityKg} kg × {formatINR(item.unitPriceSnapshot)}/kg
                    </p>
                  </div>
                  <p className="font-bold text-[#245C3A]">
                    {formatINR(item.lineTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[#EFECE0] pt-3 font-extrabold text-base text-[#18241C]">
              <span>Total Amount</span>
              <span className="text-[#245C3A]">
                {formatINR(selectedOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold">Record Farm Order</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1.5">
              <Label>Customer Name *</Label>
              <Input
                required
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Phone *</Label>
              <Input
                required
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Delivery Address</Label>
              <Input
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Channel</Label>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as "WHATSAPP" | "ADMIN" | "WEBSITE")
                  }
                  className="flex h-10 w-full rounded-xl border border-[#D8D3BC] px-3 text-sm"
                >
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="ADMIN">Admin Phone Desk</option>
                  <option value="WEBSITE">Website</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <select
                  value={custType}
                  onChange={(e) =>
                    setCustType(e.target.value as "RETAIL" | "WHOLESALE")
                  }
                  className="flex h-10 w-full rounded-xl border border-[#D8D3BC] px-3 text-sm"
                >
                  <option value="RETAIL">Retail</option>
                  <option value="WHOLESALE">Wholesale</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label>Product *</Label>
                <select
                  value={selectedProdId}
                  onChange={(e) => setSelectedProdId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-[#D8D3BC] px-3 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.stockKg} kg)
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Qty (kg)</Label>
                <Input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={qtyKg}
                  onChange={(e) => setQtyKg(e.target.value)}
                />
              </div>
            </div>
            {createErr && (
              <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                {createErr}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={creating}>
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Order &amp; Deduct Stock
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
