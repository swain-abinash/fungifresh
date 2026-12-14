"use client";

import { useState } from "react";
import { Loader2, Plus, Search, ShoppingBag, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { formatDate, formatINR } from "@/lib/utils";

export interface AdminCustomerDTO {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  address: string | null;
  customerType: string;
  orderCount: number;
  totalSpent: number;
  orders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];
}

export function AdminCustomersClient({
  customers: initialCustomers,
}: {
  customers: AdminCustomerDTO[];
}) {
  const [customers, setCustomers] = useState<AdminCustomerDTO[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminCustomerDTO | null>(null);

  // Add Customer modal state
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [customerType, setCustomerType] = useState<"RETAIL" | "WHOLESALE">("RETAIL");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          city,
          address,
          customerType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add customer");

      const created: AdminCustomerDTO = {
        id: data.customer.id,
        name: data.customer.name,
        phone: data.customer.phone,
        email: data.customer.email,
        city: data.customer.city,
        address: data.customer.address,
        customerType: data.customer.customerType,
        orderCount: 0,
        totalSpent: 0,
        orders: [],
      };
      setCustomers((prev) => [created, ...prev]);
      setAddOpen(false);
      setName("");
      setPhone("");
      setEmail("");
      setCity("");
      setAddress("");
      setNotes("");
    } catch (error) {
      setErr((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const visible = customers.filter(
    (c) =>
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#18241C]">
            Customer Directory
          </h1>
          <p className="text-sm text-[#53665A]">
            Retail families and wholesale HORECA partners synced from orders,
            WhatsApp enquiries, or added directly here.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7D8C81]" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name or phone..."
          className="pl-9"
        />
      </div>

      <div className="rounded-2xl border border-[#E2DEC9] bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#FAF8F0] border-b border-[#E2DEC9] text-left text-xs uppercase text-[#53665A]">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Segment</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spend</th>
                <th className="py-3.5 px-4 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE0]">
              {visible.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF8F0]/60">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#18241C]">{c.name}</p>
                    <p className="text-xs text-[#53665A]">
                      {c.email || c.city || "—"}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{c.phone}</td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        c.customerType === "WHOLESALE" ? "forest" : "default"
                      }
                    >
                      {c.customerType}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{c.orderCount}</td>
                  <td className="py-3.5 px-4 font-bold text-[#245C3A]">
                    {formatINR(c.totalSpent)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(c)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Order History
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAddCustomer}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE0] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#18241C]">
                Add New Customer
              </h2>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1.5">
              <Label>Customer / Business Name *</Label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Kalinga Fresh Mart"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Phone / WhatsApp *</Label>
                <Input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Segment</Label>
                <select
                  value={customerType}
                  onChange={(e) =>
                    setCustomerType(e.target.value as "RETAIL" | "WHOLESALE")
                  }
                  className="flex h-10 w-full rounded-xl border border-[#D8D3BC] px-3 text-sm"
                >
                  <option value="RETAIL">Retail</option>
                  <option value="WHOLESALE">Wholesale</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bhubaneswar / Cuttack"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Delivery Address</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, area, landmark"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Weekly schedule, preferred fish cuts..."
              />
            </div>
            {err && (
              <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                {err}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Customer
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Order History Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFECE0] pb-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#18241C]">
                  {selected.name}
                </h2>
                <p className="text-xs text-[#53665A]">
                  {selected.phone} · {selected.address || selected.city || "India"}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.orders.length === 0 ? (
              <p className="text-sm text-[#53665A]">
                No completed orders yet (WhatsApp enquiry lead).
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {selected.orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl border border-[#EFECE0] p-3 text-sm"
                  >
                    <div>
                      <p className="font-mono font-bold text-[#245C3A]">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-[#53665A]">
                        {formatDate(o.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatINR(o.totalAmount)}</p>
                      <Badge variant="outline">{o.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
