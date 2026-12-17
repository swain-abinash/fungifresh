import { z } from "zod";

export const EXPENSE_CATEGORIES = [
  { value: "SPAWN_SEEDS", label: "Mushroom Spawn & Seeds", color: "#245C3A" },
  { value: "SUBSTRATE_STRAW", label: "Paddy Straw & Substrate", color: "#6A9B55" },
  { value: "PACKAGING", label: "Polybags, Trays & Packing", color: "#2E7D32" },
  { value: "LABOR_WAGES", label: "Farm Labor & Wages", color: "#B45309" },
  { value: "ELECTRICITY_WATER", label: "Electricity, Cooling & Water", color: "#0369A1" },
  { value: "TRANSPORT_DELIVERY", label: "Transport & Fuel", color: "#7C3AED" },
  { value: "MAINTENANCE", label: "Grow Room Maintenance", color: "#C2410C" },
  { value: "EQUIPMENT", label: "Tools & Farm Equipment", color: "#0F766E" },
  { value: "MISCELLANEOUS", label: "Misc Farm Supplies", color: "#4B5563" },
] as const;

export type ExpenseCategoryValue = (typeof EXPENSE_CATEGORIES)[number]["value"];

export const PAYMENT_MODES = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
  "Credit / Account",
] as const;

export const expenseCreateSchema = z.object({
  title: z.string().min(2, "Item name must be at least 2 characters").max(180),
  category: z.enum([
    "SPAWN_SEEDS",
    "SUBSTRATE_STRAW",
    "PACKAGING",
    "LABOR_WAGES",
    "ELECTRICITY_WATER",
    "TRANSPORT_DELIVERY",
    "MAINTENANCE",
    "EQUIPMENT",
    "MISCELLANEOUS",
  ]),
  amount: z.coerce.number().positive("Amount must be greater than ₹0").max(10000000),
  quantity: z.union([z.coerce.number().positive(), z.literal(""), z.null(), z.undefined()]).transform((v) =>
    v === "" || v === undefined ? null : v
  ),
  unit: z.string().max(30).optional().nullable(),
  expenseDate: z.string().min(4).max(40).optional(),
  paymentMode: z.string().max(40).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export const expenseUpdateSchema = expenseCreateSchema.partial();

export interface ExpenseDTO {
  id: string;
  title: string;
  category: ExpenseCategoryValue;
  amount: number;
  quantity: number | null;
  unit: string | null;
  expenseDate: string;
  paymentMode: string | null;
  notes: string | null;
  recordedBy: string | null;
  createdAt: string;
}

export type ExpensePeriod = "all" | "today" | "week" | "month" | "year";

const IST_OFFSET_MS = 330 * 60 * 1000;

/** Returns YYYY-MM-DD in India Standard Time (UTC+05:30). */
export function toISTDateKey(input: Date | string): string {
  const d = typeof input === "string" ? new Date(input) : input;
  const shifted = new Date(d.getTime() + IST_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

/** Parses YYYY-MM-DD from date picker as midday IST so it stays on that calendar date across timezones. */
export function parseExpenseDateInput(value?: string): Date {
  if (!value) return new Date();
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00+05:30`);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function getPeriodBoundsIST(now: Date = new Date()) {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  const todayKey = shifted.toISOString().slice(0, 10); // YYYY-MM-DD
  const monthKey = todayKey.slice(0, 7); // YYYY-MM
  const yearKey = todayKey.slice(0, 4); // YYYY

  // Start of ISO week (Monday) in IST
  const dayOfWeek = shifted.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = (dayOfWeek + 6) % 7;
  const weekStartShifted = new Date(shifted);
  weekStartShifted.setUTCDate(shifted.getUTCDate() - diffToMon);
  const weekStartKey = weekStartShifted.toISOString().slice(0, 10);

  return { todayKey, weekStartKey, monthKey, yearKey };
}

export function matchesPeriod(
  expenseDate: Date | string,
  period: ExpensePeriod,
  now: Date = new Date()
): boolean {
  if (period === "all") return true;
  const key = toISTDateKey(expenseDate);
  const { todayKey, weekStartKey, monthKey, yearKey } = getPeriodBoundsIST(now);

  if (period === "today") return key === todayKey;
  if (period === "week") return key >= weekStartKey && key <= todayKey;
  if (period === "month") return key.startsWith(monthKey);
  if (period === "year") return key.startsWith(yearKey);
  return true;
}

export function getCategoryMeta(category: string) {
  return (
    EXPENSE_CATEGORIES.find((c) => c.value === category) ||
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export interface ExpenseSummaryDTO {
  dailyTotal: number;
  dailyCount: number;
  weeklyTotal: number;
  weeklyCount: number;
  monthlyTotal: number;
  monthlyCount: number;
  annualTotal: number;
  annualCount: number;
  allTimeTotal: number;
  allTimeCount: number;
  categoryTotals: {
    category: ExpenseCategoryValue;
    label: string;
    color: string;
    total: number;
    count: number;
    percentage: number;
  }[];
  dailyTrend: {
    dateKey: string;
    label: string;
    total: number;
  }[];
  monthlyTrend: {
    monthKey: string;
    label: string;
    total: number;
  }[];
}

export function summarizeExpenses(
  expenses: ExpenseDTO[],
  now: Date = new Date()
): ExpenseSummaryDTO {
  const { todayKey, weekStartKey, monthKey, yearKey } = getPeriodBoundsIST(now);

  let dailyTotal = 0;
  let dailyCount = 0;
  let weeklyTotal = 0;
  let weeklyCount = 0;
  let monthlyTotal = 0;
  let monthlyCount = 0;
  let annualTotal = 0;
  let annualCount = 0;
  let allTimeTotal = 0;

  const catTotals = new Map<ExpenseCategoryValue, { total: number; count: number }>();
  for (const cat of EXPENSE_CATEGORIES) {
    catTotals.set(cat.value, { total: 0, count: 0 });
  }

  // Build 14-day daily trend buckets
  const shiftedNow = new Date(now.getTime() + IST_OFFSET_MS);
  const dailyMap = new Map<string, { label: string; total: number }>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(shiftedNow);
    d.setUTCDate(shiftedNow.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      label: d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      total: 0,
    });
  }

  // Build 12-month annual trend buckets for the current year
  const currentYearNum = Number(yearKey);
  const monthlyMap = new Map<string, { label: string; total: number }>();
  for (let m = 0; m < 12; m++) {
    const d = new Date(Date.UTC(currentYearNum, m, 1));
    const mKey = `${currentYearNum}-${String(m + 1).padStart(2, "0")}`;
    monthlyMap.set(mKey, {
      label: d.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }),
      total: 0,
    });
  }

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    const dKey = toISTDateKey(exp.expenseDate);
    const mKey = dKey.slice(0, 7);

    allTimeTotal += amt;

    if (dKey === todayKey) {
      dailyTotal += amt;
      dailyCount++;
    }
    if (dKey >= weekStartKey && dKey <= todayKey) {
      weeklyTotal += amt;
      weeklyCount++;
    }
    if (dKey.startsWith(monthKey)) {
      monthlyTotal += amt;
      monthlyCount++;
    }
    if (dKey.startsWith(yearKey)) {
      annualTotal += amt;
      annualCount++;
    }

    const catBucket = catTotals.get(exp.category) ?? catTotals.get("MISCELLANEOUS")!;
    catBucket.total += amt;
    catBucket.count += 1;

    const dayBucket = dailyMap.get(dKey);
    if (dayBucket) dayBucket.total += amt;

    const monthBucket = monthlyMap.get(mKey);
    if (monthBucket) monthBucket.total += amt;
  }

  const baseTotal = annualTotal > 0 ? annualTotal : allTimeTotal;
  const categoryTotals = EXPENSE_CATEGORIES.map((meta) => {
    const bucket = catTotals.get(meta.value) ?? { total: 0, count: 0 };
    return {
      category: meta.value,
      label: meta.label,
      color: meta.color,
      total: bucket.total,
      count: bucket.count,
      percentage: baseTotal > 0 ? Math.round((bucket.total / baseTotal) * 100) : 0,
    };
  })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.total - a.total);

  return {
    dailyTotal,
    dailyCount,
    weeklyTotal,
    weeklyCount,
    monthlyTotal,
    monthlyCount,
    annualTotal,
    annualCount,
    allTimeTotal,
    allTimeCount: expenses.length,
    categoryTotals,
    dailyTrend: Array.from(dailyMap.entries()).map(([dateKey, v]) => ({
      dateKey,
      label: v.label,
      total: v.total,
    })),
    monthlyTrend: Array.from(monthlyMap.entries()).map(([monthKey, v]) => ({
      monthKey,
      label: v.label,
      total: v.total,
    })),
  };
}
