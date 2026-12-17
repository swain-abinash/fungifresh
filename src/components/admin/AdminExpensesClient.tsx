"use client";

import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Download,
  IndianRupee,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { formatDate, formatINR } from "@/lib/utils";
import {
  EXPENSE_CATEGORIES,
  PAYMENT_MODES,
  getCategoryMeta,
  matchesPeriod,
  summarizeExpenses,
  toISTDateKey,
  type ExpenseCategoryValue,
  type ExpenseDTO,
  type ExpensePeriod,
} from "@/lib/expenses";

const QUICK_PRESETS: {
  label: string;
  title: string;
  category: ExpenseCategoryValue;
  unit?: string;
}[] = [
  { label: "Oyster Spawn", title: "Oyster Mushroom Spawn", category: "SPAWN_SEEDS", unit: "kg" },
  { label: "Paddy Straw", title: "Dry Paddy Straw Bundles", category: "SUBSTRATE_STRAW", unit: "bundles" },
  { label: "Polybags", title: "PP Growing & Packing Polybags", category: "PACKAGING", unit: "pcs" },
  { label: "Daily Labor", title: "Farm & Harvesting Daily Labor", category: "LABOR_WAGES", unit: "workers" },
  { label: "Electricity / Mist", title: "Grow Room Electricity & Water", category: "ELECTRICITY_WATER", unit: "units" },
  { label: "Delivery Fuel", title: "Local Delivery Transport / Fuel", category: "TRANSPORT_DELIVERY", unit: "L" },
];

const PERIOD_TABS: { key: ExpensePeriod; label: string }[] = [
  { key: "all", label: "All Entries" },
  { key: "today", label: "Today (Daily)" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year (Annual)" },
];

export function AdminExpensesClient({
  initialExpenses,
}: {
  initialExpenses: ExpenseDTO[];
}) {
  const [expenses, setExpenses] = useState<ExpenseDTO[]>(initialExpenses);
  const [period, setPeriod] = useState<ExpensePeriod>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [chartMode, setChartMode] = useState<"daily" | "monthly">("daily");

  // Quick add form state
  const todayIST = useMemo(() => toISTDateKey(new Date()), []);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategoryValue>("SUBSTRATE_STRAW");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");
  const [expenseDate, setExpenseDate] = useState(todayIST);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Edit modal state
  const [editing, setEditing] = useState<ExpenseDTO | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState<ExpenseCategoryValue>("MISCELLANEOUS");
  const [editAmount, setEditAmount] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editDate, setEditDate] = useState(todayIST);
  const [editPayment, setEditPayment] = useState("Cash");
  const [editNotes, setEditNotes] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const summary = useMemo(() => summarizeExpenses(expenses), [expenses]);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((item) => {
      if (!matchesPeriod(item.expenseDate, period)) return false;
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (q) {
        const meta = getCategoryMeta(item.category);
        const hay = `${item.title} ${meta.label} ${item.notes || ""} ${item.paymentMode || ""} ${item.recordedBy || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [expenses, period, categoryFilter, search]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          amount: Number(amount),
          quantity: quantity ? Number(quantity) : null,
          unit: unit.trim() || null,
          expenseDate,
          paymentMode,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save expense");

      setExpenses((prev) =>
        [data.expense as ExpenseDTO, ...prev].sort(
          (a, b) =>
            new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime()
        )
      );
      setTitle("");
      setAmount("");
      setQuantity("");
      setNotes("");
      setSuccessMsg(`Added "${data.expense.title}" (${formatINR(data.expense.amount)})`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item: ExpenseDTO) {
    setEditing(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditAmount(String(item.amount));
    setEditQuantity(item.quantity !== null ? String(item.quantity) : "");
    setEditUnit(item.unit || "");
    setEditDate(toISTDateKey(item.expenseDate));
    setEditPayment(item.paymentMode || "Cash");
    setEditNotes(item.notes || "");
    setEditError(null);
  }

  async function handleUpdateExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setEditSaving(true);
    setEditError(null);

    try {
      const res = await fetch(`/api/expenses/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          amount: Number(editAmount),
          quantity: editQuantity ? Number(editQuantity) : null,
          unit: editUnit.trim() || null,
          expenseDate: editDate,
          paymentMode: editPayment,
          notes: editNotes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update expense");

      setExpenses((prev) =>
        prev
          .map((item) => (item.id === editing.id ? (data.expense as ExpenseDTO) : item))
          .sort(
            (a, b) =>
              new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime()
          )
      );
      setEditing(null);
    } catch (err) {
      setEditError((err as Error).message);
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDelete(id: string, itemTitle: string) {
    if (!window.confirm(`Delete expense entry "${itemTitle}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      setExpenses((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setDeletingId(null);
    }
  }

  function exportCsv() {
    const headers = [
      "Date",
      "Item / Description",
      "Category",
      "Qty",
      "Unit",
      "Amount (INR)",
      "Payment Mode",
      "Recorded By",
      "Notes",
    ];
    const rows = filteredExpenses.map((e) => [
      toISTDateKey(e.expenseDate),
      `"${e.title.replace(/"/g, '""')}"`,
      `"${getCategoryMeta(e.category).label}"`,
      e.quantity ?? "",
      `"${(e.unit || "").replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      `"${(e.paymentMode || "").replace(/"/g, '""')}"`,
      `"${(e.recordedBy || "").replace(/"/g, '""')}"`,
      `"${(e.notes || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shroombari-expenses-${period}-${todayIST}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const periodCards = [
    {
      label: "Today (Daily)",
      value: formatINR(summary.dailyTotal),
      sub: `${summary.dailyCount} item${summary.dailyCount === 1 ? "" : "s"} logged today`,
      icon: IndianRupee,
      badge: "Daily",
      onClick: () => setPeriod("today"),
    },
    {
      label: "This Week (Mon–Sun)",
      value: formatINR(summary.weeklyTotal),
      sub: `${summary.weeklyCount} item${summary.weeklyCount === 1 ? "" : "s"} this week`,
      icon: CalendarDays,
      badge: "Weekly",
      onClick: () => setPeriod("week"),
    },
    {
      label: "This Month",
      value: formatINR(summary.monthlyTotal),
      sub: `${summary.monthlyCount} item${summary.monthlyCount === 1 ? "" : "s"} this month`,
      icon: Calendar,
      badge: "Monthly",
      onClick: () => setPeriod("month"),
    },
    {
      label: "This Year (Annual)",
      value: formatINR(summary.annualTotal),
      sub: `${summary.annualCount} items · All-time: ${formatINR(summary.allTimeTotal)}`,
      icon: CalendarRange,
      badge: "Annual",
      onClick: () => setPeriod("year"),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#18241C]">
            Daily Farm Expense Tracker
          </h1>
          <p className="text-sm text-[#53665A] mt-1">
            Log daily materials, spawn, paddy straw, packing &amp; labor item by item with live Daily, Weekly, Monthly &amp; Annual totals.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* 4 Auto-Calculated Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {periodCards.map((card) => (
          <Card
            key={card.label}
            onClick={card.onClick}
            className="cursor-pointer transition-all hover:border-[#6A9B55] hover:shadow-md"
          >
            <CardContent className="pt-6 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#53665A]">
                    {card.label}
                  </p>
                </div>
                <p className="mt-2 font-serif text-2xl font-bold text-[#18241C]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#6A9B55] font-medium">
                  {card.sub}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4E8] text-[#245C3A]">
                <card.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Item-by-Item Daily Expense Form */}
      <Card className="border-[#D8D3B8] shadow-sm">
        <CardHeader className="pb-4 border-b border-[#E2DEC9]/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wallet className="h-5 w-5 text-[#245C3A]" />
              Add Daily Expense Item
            </CardTitle>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#53665A] mr-1">
                Quick Fill:
              </span>
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setTitle(preset.title);
                    setCategory(preset.category);
                    if (preset.unit) setUnit(preset.unit);
                  }}
                  className="rounded-full border border-[#E2DEC9] bg-[#FAF8F0] px-2.5 py-1 text-xs font-semibold text-[#245C3A] hover:bg-[#EEF4E8] hover:border-[#6A9B55] transition-colors cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2 space-y-1">
                <Label htmlFor="exp-title">Item / Material Used *</Label>
                <Input
                  id="exp-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Dry Paddy Straw, Oyster Spawn..."
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="exp-cat">Category *</Label>
                <select
                  id="exp-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategoryValue)}
                  className="flex h-11 w-full rounded-xl border border-[#E2DEC9] bg-white px-3 text-sm"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="exp-amt">Amount (₹) *</Label>
                <Input
                  id="exp-amt"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 850"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="exp-qty">Qty &amp; Unit (Optional)</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  <Input
                    id="exp-qty"
                    type="number"
                    step="0.01"
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Qty"
                  />
                  <Input
                    aria-label="Unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="kg/pcs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="exp-date">Date *</Label>
                <Input
                  id="exp-date"
                  type="date"
                  required
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
              <div className="space-y-1">
                <Label htmlFor="exp-pay">Payment Mode</Label>
                <select
                  id="exp-pay"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-[#E2DEC9] bg-white px-3 text-sm"
                >
                  {PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-4 space-y-1">
                <Label htmlFor="exp-notes">Notes / Vendor / Room Info (Optional)</Label>
                <Input
                  id="exp-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Grow Room 2 batch or vendor name..."
                />
              </div>

              <div>
                <Button type="submit" className="w-full h-11" disabled={saving}>
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Add Expense
                </Button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-700 font-semibold">{error}</p>
            )}
            {successMsg && (
              <p className="text-xs text-[#245C3A] font-semibold bg-[#EEF4E8] border border-[#6A9B55]/30 rounded-xl px-3 py-2">
                {successMsg}
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Spend Charts & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-[#245C3A]" />
              {chartMode === "daily"
                ? "Daily Spend Trend (Last 14 Days)"
                : "Annual Monthly Spend Trend"}
            </CardTitle>
            <div className="inline-flex rounded-xl border border-[#E2DEC9] bg-[#FAF8F0] p-1">
              <button
                type="button"
                onClick={() => setChartMode("daily")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  chartMode === "daily"
                    ? "bg-[#245C3A] text-white"
                    : "text-[#53665A] hover:text-[#18241C]"
                }`}
              >
                14 Days (Daily)
              </button>
              <button
                type="button"
                onClick={() => setChartMode("monthly")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  chartMode === "monthly"
                    ? "bg-[#245C3A] text-white"
                    : "text-[#53665A] hover:text-[#18241C]"
                }`}
              >
                12 Months (Annual)
              </button>
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(chartMode === "daily"
                  ? summary.dailyTrend
                  : summary.monthlyTrend
                ).map(({ label, total }) => ({ label, total }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2DEC9" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatINR(Number(value))}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E2DEC9",
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Expense (₹)"
                  fill="#245C3A"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Spend by Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5 max-h-72 overflow-y-auto pr-2">
            {summary.categoryTotals.length === 0 ? (
              <p className="text-sm text-[#53665A] py-8 text-center">
                Add expenses to see your category breakdown.
              </p>
            ) : (
              summary.categoryTotals.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#18241C] truncate pr-2">
                      {cat.label}
                    </span>
                    <span className="text-[#245C3A] shrink-0">
                      {formatINR(cat.total)} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#FAF8F0] overflow-hidden border border-[#E2DEC9]/60">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, cat.percentage)}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters & Expense Ledger Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Period Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {PERIOD_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setPeriod(tab.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  period === tab.key
                    ? "bg-[#245C3A] text-white border-[#245C3A]"
                    : "bg-white text-[#53665A] border-[#E2DEC9] hover:border-[#6A9B55]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E2DEC9] bg-white px-3 text-xs font-medium"
            >
              <option value="ALL">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#53665A]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search item, note, mode..."
                className="pl-9 h-10"
              />
            </div>
          </div>
        </div>

        {/* Filtered Subtotal Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#EEF4E8] border border-[#6A9B55]/30 px-4 py-2.5 text-sm">
          <span className="font-medium text-[#18241C]">
            Showing <strong>{filteredExpenses.length}</strong> expense item
            {filteredExpenses.length === 1 ? "" : "s"}
          </span>
          <span className="font-bold text-[#245C3A]">
            Filtered Total: {formatINR(filteredTotal)}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#E2DEC9] bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2DEC9] bg-[#FAF8F0] text-xs font-bold uppercase text-[#53665A]">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Item / Description</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Qty</th>
                <th className="px-5 py-3.5">Mode</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DEC9]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm text-[#53665A]"
                  >
                    No expense entries match the selected filter. Use the form above to add daily items.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF8F0]/60">
                      <td className="px-5 py-3.5 whitespace-nowrap text-xs font-medium text-[#53665A]">
                        {formatDate(item.expenseDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#18241C]">{item.title}</p>
                        {(item.notes || item.recordedBy) && (
                          <p className="text-xs text-[#53665A] mt-0.5">
                            {item.notes ? `${item.notes} · ` : ""}
                            {item.recordedBy ? `By ${item.recordedBy}` : ""}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="default" className="text-[11px]">
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#18241C]">
                        {item.quantity !== null
                          ? `${item.quantity}${item.unit ? ` ${item.unit}` : ""}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#53665A]">
                        {item.paymentMode || "—"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-right font-bold text-[#245C3A]">
                        {formatINR(item.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item.id, item.title)}
                            className="text-red-600 hover:bg-red-50 hover:border-red-300"
                            aria-label={`Delete ${item.title}`}
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Expense Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E2DEC9] pb-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#18241C]">
                  Edit Expense Entry
                </h2>
                <p className="text-xs text-[#53665A]">
                  Update details for daily ledger accuracy
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 hover:bg-[#FAF8F0]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateExpense} className="space-y-3">
              <div className="space-y-1">
                <Label>Item / Material Used *</Label>
                <Input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Category *</Label>
                  <select
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value as ExpenseCategoryValue)
                    }
                    className="flex h-11 w-full rounded-xl border border-[#E2DEC9] bg-white px-3 text-sm"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Amount (₹) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Unit</Label>
                  <Input
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    placeholder="kg / pcs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Payment Mode</Label>
                <select
                  value={editPayment}
                  onChange={(e) => setEditPayment(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-[#E2DEC9] bg-white px-3 text-sm"
                >
                  {PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label>Notes</Label>
                <Textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={2}
                />
              </div>

              {editError && (
                <p className="text-xs text-red-600 font-semibold">{editError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={editSaving}>
                  {editSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Pencil className="h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
