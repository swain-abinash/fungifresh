"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Edit2,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  Fish,
  Sprout,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/input";
import { formatINR } from "@/lib/utils";

interface CategoryOption {
  id: string;
  name: string;
  type: "MUSHROOM" | "FISH" | "ORGANIC_AGRI";
}

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductDTO[];
  categories: CategoryOption[];
}) {
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "MUSHROOM" | "FISH">("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [productType, setProductType] = useState<"MUSHROOM" | "FISH" | "ORGANIC_AGRI">("MUSHROOM");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerKg, setPricePerKg] = useState("250");
  const [minOrderKg, setMinOrderKg] = useState("0.5");
  const [stockKg, setStockKg] = useState("25");
  const [lowStockThresholdKg, setLowStockThresholdKg] = useState("10");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState("/images/mushroom-oyster.jpg");
  const [imagePublicId, setImagePublicId] = useState<string | null>(null);

  // Mushroom fields
  const [variety, setVariety] = useState("");
  const [growingMethod, setGrowingMethod] = useState("");
  const [freshnessInfo, setFreshnessInfo] = useState("");
  const [shelfLifeDays, setShelfLifeDays] = useState("5");
  const [harvestDate, setHarvestDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  // Fish fields
  const [species, setSpecies] = useState("");
  const [sizeOrGrade, setSizeOrGrade] = useState("");
  const [waterSource, setWaterSource] = useState("");
  const [catchDate, setCatchDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [cleaningOptions, setCleaningOptions] = useState("");

  function openCreate() {
    setEditing(null);
    setError(null);
    setName("");
    const defaultCat = categories[0];
    setCategoryId(defaultCat?.id || "");
    setProductType(defaultCat?.type || "MUSHROOM");
    setShortDescription("");
    setDescription("");
    setPricePerKg("250");
    setMinOrderKg("0.5");
    setStockKg("25");
    setLowStockThresholdKg("10");
    setIsFeatured(false);
    setIsAvailable(true);
    setImageUrl("/images/mushroom-oyster.jpg");
    setImagePublicId(null);
    setVariety("");
    setGrowingMethod("");
    setFreshnessInfo("");
    setShelfLifeDays("5");
    setHarvestDate(new Date().toISOString().slice(0, 10));
    setSpecies("");
    setSizeOrGrade("");
    setWaterSource("");
    setCatchDate(new Date().toISOString().slice(0, 10));
    setCleaningOptions("");
    setModalOpen(true);
  }

  function openEdit(p: ProductDTO) {
    setEditing(p);
    setError(null);
    setName(p.name);
    setCategoryId(p.categoryId);
    setProductType(p.productType);
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setPricePerKg(String(p.pricePerKg));
    setMinOrderKg(String(p.minOrderKg));
    setStockKg(String(p.stockKg));
    setLowStockThresholdKg(String(p.lowStockThresholdKg));
    setIsFeatured(p.isFeatured);
    setIsAvailable(p.isAvailable);
    setImageUrl(p.primaryImage);
    setImagePublicId(null);
    setVariety(p.variety || "");
    setGrowingMethod(p.growingMethod || "");
    setFreshnessInfo(p.freshnessInfo || "");
    setShelfLifeDays(p.shelfLifeDays ? String(p.shelfLifeDays) : "5");
    setHarvestDate(
      p.harvestDate ? p.harvestDate.slice(0, 10) : new Date().toISOString().slice(0, 10)
    );
    setSpecies(p.species || "");
    setSizeOrGrade(p.sizeOrGrade || "");
    setWaterSource(p.waterSource || "");
    setCatchDate(
      p.catchDate ? p.catchDate.slice(0, 10) : new Date().toISOString().slice(0, 10)
    );
    setCleaningOptions(p.cleaningOptions || "");
    setModalOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setImageUrl(data.url);
      setImagePublicId(data.publicId || null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name,
      categoryId,
      productType,
      shortDescription,
      description,
      pricePerKg: Number(pricePerKg),
      minOrderKg: Number(minOrderKg),
      stockKg: Number(stockKg),
      lowStockThresholdKg: Number(lowStockThresholdKg),
      isFeatured,
      isAvailable,
      imageUrl,
      imagePublicId,
      ...(productType === "MUSHROOM"
        ? {
            variety: variety || null,
            growingMethod: growingMethod || null,
            freshnessInfo: freshnessInfo || null,
            shelfLifeDays: shelfLifeDays ? Number(shelfLifeDays) : null,
            harvestDate: harvestDate || null,
          }
        : {
            species: species || null,
            sizeOrGrade: sizeOrGrade || null,
            waterSource: waterSource || null,
            catchDate: catchDate || null,
            cleaningOptions: cleaningOptions || null,
          }),
    };

    try {
      const res = await fetch(
        editing ? `/api/products/${editing.id}` : "/api/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (editing) {
        setProducts((prev) =>
          prev.map((item) => (item.id === editing.id ? data.product : item))
        );
      } else {
        setProducts((prev) => [data.product, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(p: ProductDTO) {
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !p.isAvailable }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? data.product : item))
      );
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function handleDelete(p: ProductDTO) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const visibleProducts = products.filter((p) => {
    if (filterType !== "ALL" && p.productType !== filterType) return false;
    if (
      search.trim() &&
      !p.name.toLowerCase().includes(search.toLowerCase()) &&
      !(p.variety || "").toLowerCase().includes(search.toLowerCase()) &&
      !(p.species || "").toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#18241C]">
            Product Management
          </h1>
          <p className="text-sm text-[#53665A]">
            Create, edit, upload images, and manage Mushroom &amp; Fish listings.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add New Product
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-[#E2DEC9] bg-white p-4">
        <div className="flex gap-2">
          {(["ALL", "MUSHROOM", "FISH"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                filterType === t
                  ? "bg-[#245C3A] text-white"
                  : "bg-[#FAF8F0] text-[#53665A]"
              }`}
            >
              {t === "ALL" ? "All" : t === "MUSHROOM" ? "Mushrooms" : "Fresh Fish"}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7D8C81]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter products..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-[#E2DEC9] bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#FAF8F0] border-b border-[#E2DEC9] text-left text-xs uppercase text-[#53665A]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Division</th>
                <th className="py-3.5 px-4">Price / kg</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE0]">
              {visibleProducts.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F0]/60">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E2DEC9]">
                        <Image
                          src={p.primaryImage}
                          alt={p.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-[#18241C]">{p.name}</p>
                        <p className="text-xs text-[#53665A]">
                          {p.productType === "FISH" ? p.species : p.variety}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={p.productType === "FISH" ? "forest" : "default"}>
                      {p.productType === "FISH" ? (
                        <Fish className="h-3 w-3" />
                      ) : (
                        <Sprout className="h-3 w-3" />
                      )}
                      {p.productType}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-bold text-[#245C3A]">
                    {formatINR(p.pricePerKg)}
                  </td>
                  <td className="py-3 px-4 font-semibold">
                    {p.stockKg} kg
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(p)}
                      className="cursor-pointer"
                    >
                      <Badge variant={p.isAvailable ? "leaf" : "danger"}>
                        {p.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(p)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(p)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#EFECE0] pb-4">
              <h2 className="font-serif text-2xl font-bold text-[#18241C]">
                {editing ? `Edit ${editing.name}` : "Add New Farm Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 hover:bg-[#FAF8F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Product Name *</Label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Pearl Oyster Mushroom"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category *</Label>
                  <select
                    value={categoryId}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.id === e.target.value);
                      setCategoryId(e.target.value);
                      if (cat) setProductType(cat.type);
                    }}
                    className="flex h-10 w-full rounded-xl border border-[#D8D3BC] bg-white px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label>Price / kg (INR) *</Label>
                  <Input
                    type="number"
                    required
                    min={1}
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Stock (kg) *</Label>
                  <Input
                    type="number"
                    step="0.5"
                    required
                    min={0}
                    value={stockKg}
                    onChange={(e) => setStockKg(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Min Order (kg)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={minOrderKg}
                    onChange={(e) => setMinOrderKg(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Low Stock Alert</Label>
                  <Input
                    type="number"
                    min={0}
                    value={lowStockThresholdKg}
                    onChange={(e) => setLowStockThresholdKg(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Short Description *</Label>
                <Input
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise 1-line product summary"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Full Description *</Label>
                <Textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Dynamic Mushroom vs Fish Attributes */}
              {productType === "MUSHROOM" ? (
                <div className="rounded-2xl bg-[#FAF8F0] p-4 border border-[#E2DEC9] space-y-3">
                  <p className="text-xs font-bold uppercase text-[#245C3A]">
                    Mushroom Cultivation Attributes
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Variety</Label>
                      <Input
                        value={variety}
                        onChange={(e) => setVariety(e.target.value)}
                        placeholder="Pleurotus ostreatus"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Harvest Date</Label>
                      <Input
                        type="date"
                        value={harvestDate}
                        onChange={(e) => setHarvestDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Growing Method</Label>
                      <Input
                        value={growingMethod}
                        onChange={(e) => setGrowingMethod(e.target.value)}
                        placeholder="Organic paddy-straw vertical racks"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Shelf Life (Days)</Label>
                      <Input
                        type="number"
                        value={shelfLifeDays}
                        onChange={(e) => setShelfLifeDays(e.target.value)}
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label>Freshness Info</Label>
                      <Input
                        value={freshnessInfo}
                        onChange={(e) => setFreshnessInfo(e.target.value)}
                        placeholder="Harvested 5:30 AM daily; zero chemical whiteners"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FAF8F0] p-4 border border-[#E2DEC9] space-y-3">
                  <p className="text-xs font-bold uppercase text-[#245C3A]">
                    Freshwater Fish Aquaculture Attributes
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Species</Label>
                      <Input
                        value={species}
                        onChange={(e) => setSpecies(e.target.value)}
                        placeholder="Labeo rohita"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Catch Date</Label>
                      <Input
                        type="date"
                        value={catchDate}
                        onChange={(e) => setCatchDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Size or Grade</Label>
                      <Input
                        value={sizeOrGrade}
                        onChange={(e) => setSizeOrGrade(e.target.value)}
                        placeholder="Grade A (1.2 - 1.8 kg)"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Water Source</Label>
                      <Input
                        value={waterSource}
                        onChange={(e) => setWaterSource(e.target.value)}
                        placeholder="Aerated freshwater pond"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label>Cleaning &amp; Cut Options</Label>
                      <Input
                        value={cleaningOptions}
                        onChange={(e) => setCleaningOptions(e.target.value)}
                        placeholder="Whole Cleaned, Curry Cut, Fillets"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Image Upload (Cloudinary / Local) */}
              <div className="space-y-2">
                <Label>Product Image (Upload or URL)</Label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/images/mushroom-oyster.jpg"
                  />
                  <label className="inline-flex items-center gap-2 rounded-xl border border-[#245C3A] bg-[#E9F1E4] px-4 py-2 text-xs font-bold text-[#245C3A] cursor-pointer shrink-0 hover:bg-[#d7e8ce]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    Upload Image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#245C3A]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#245C3A]"
                  />
                  Available for Sale
                </label>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create Product"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
