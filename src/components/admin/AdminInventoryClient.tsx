"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

export interface InventoryItemDTO {
  id: string;
  productId: string;
  productName: string;
  productType: string;
  categoryName: string;
  stockKg: number;
  lowStockThresholdKg: number;
  isLowStock: boolean;
  harvestDate: string | null;
  batchCode: string | null;
}

export function AdminInventoryClient({
  initialItems,
}: {
  initialItems: InventoryItemDTO[];
}) {
  const [items, setItems] = useState<InventoryItemDTO[]>(initialItems);
  const [tab, setTab] = useState<"ALL" | "MUSHROOM" | "FISH">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItemDTO | null>(null);
  const [stockInput, setStockInput] = useState("");
  const [thresholdInput, setThresholdInput] = useState("");
  const [harvestInput, setHarvestInput] = useState("");
  const [batchInput, setBatchInput] = useState("");

  async function quickAdjust(
    productId: string,
    adjustmentType: "ADD" | "SUBTRACT",
    quantityKg: number
  ) {
    setBusyId(productId);
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, adjustmentType, quantityKg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to adjust stock");

      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? {
                ...item,
                stockKg: data.inventory.stockKg,
                isLowStock:
                  data.inventory.stockKg <= data.inventory.lowStockThresholdKg,
              }
            : item
        )
      );
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  function openEditModal(item: InventoryItemDTO) {
    setEditingItem(item);
    setStockInput(String(item.stockKg));
    setThresholdInput(String(item.lowStockThresholdKg));
    setHarvestInput(
      item.harvestDate
        ? item.harvestDate.slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setBatchInput(item.batchCode || "");
  }

  async function saveDetailedStock(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setBusyId(editingItem.productId);
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: editingItem.productId,
          adjustmentType: "SET",
          quantityKg: Number(stockInput),
          lowStockThresholdKg: Number(thresholdInput),
          harvestDate: harvestInput,
          batchCode: batchInput || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setItems((prev) =>
        prev.map((item) =>
          item.productId === editingItem.productId
            ? {
                ...item,
                stockKg: data.inventory.stockKg,
                lowStockThresholdKg: data.inventory.lowStockThresholdKg,
                harvestDate: data.inventory.harvestDate,
                batchCode: data.inventory.batchCode,
                isLowStock:
                  data.inventory.stockKg <= data.inventory.lowStockThresholdKg,
              }
            : item
        )
      );
      setEditingItem(null);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const filtered = items.filter(
    (i) => tab === "ALL" || i.productType === tab
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#18241C]">
          Inventory &amp; Harvest Stock (kg)
        </h1>
        <p className="text-sm text-[#53665A]">
          Transactional stock ledger for daily Mushroom harvests and Freshwater
          Fish pond catches.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["ALL", "MUSHROOM", "FISH"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === t
                ? "bg-[#245C3A] text-white"
                : "bg-white border border-[#E2DEC9] text-[#53665A]"
            }`}
          >
            {t === "ALL"
              ? "All Stock"
              : t === "MUSHROOM"
                ? "Mushroom Stock"
                : "Fresh Fish Stock"}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2DEC9] bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#FAF8F0] border-b border-[#E2DEC9] text-left text-xs uppercase text-[#53665A]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Batch Code</th>
                <th className="py-3.5 px-4">Harvest / Catch Date</th>
                <th className="py-3.5 px-4">Current Stock</th>
                <th className="py-3.5 px-4">Alert Status</th>
                <th className="py-3.5 px-4 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE0]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8F0]/60">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#18241C]">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#6A9B55] font-semibold">
                      {item.categoryName}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#53665A]">
                    {item.batchCode || "—"}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#53665A]">
                    {formatDate(item.harvestDate)}
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-base text-[#245C3A]">
                    {item.stockKg} kg
                  </td>
                  <td className="py-3.5 px-4">
                    {item.isLowStock ? (
                      <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" />
                        Low (&le; {item.lowStockThresholdKg} kg)
                      </Badge>
                    ) : (
                      <Badge variant="leaf">
                        <CheckCircle2 className="h-3 w-3" />
                        Healthy
                      </Badge>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item.productId}
                        onClick={() => quickAdjust(item.productId, "SUBTRACT", 1)}
                      >
                        <Minus className="h-3 w-3" />1 kg
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item.productId}
                        onClick={() => quickAdjust(item.productId, "ADD", 5)}
                      >
                        <Plus className="h-3 w-3" />5 kg
                      </Button>
                      <Button
                        size="sm"
                        disabled={busyId === item.productId}
                        onClick={() => openEditModal(item)}
                      >
                        {busyId === item.productId ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Update Batch"
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={saveDetailedStock}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-[#18241C]">
              Update Stock: {editingItem.productName}
            </h2>
            <div className="space-y-1.5">
              <Label>Available Stock (kg)</Label>
              <Input
                type="number"
                step="0.5"
                min={0}
                required
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Low Stock Alert Threshold (kg)</Label>
              <Input
                type="number"
                step="0.5"
                min={0}
                required
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Harvest / Catch Date</Label>
              <Input
                type="date"
                value={harvestInput}
                onChange={(e) => setHarvestInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Batch Code</Label>
              <Input
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder="FF-BATCH-001"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busyId === editingItem.productId}>
                Save Batch Stock
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
