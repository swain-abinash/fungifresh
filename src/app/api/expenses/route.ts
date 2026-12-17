import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError, sanitizeText } from "@/lib/api-utils";
import {
  expenseCreateSchema,
  matchesPeriod,
  parseExpenseDateInput,
  summarizeExpenses,
  type ExpenseCategoryValue,
  type ExpenseDTO,
  type ExpensePeriod,
} from "@/lib/expenses";

function serializeExpense(e: {
  id: string;
  title: string;
  category: string;
  amount: unknown;
  quantity: unknown;
  unit: string | null;
  expenseDate: Date;
  paymentMode: string | null;
  notes: string | null;
  recordedBy: string | null;
  createdAt: Date;
}): ExpenseDTO {
  return {
    id: e.id,
    title: e.title,
    category: e.category as ExpenseCategoryValue,
    amount: Number(e.amount),
    quantity: e.quantity !== null && e.quantity !== undefined ? Number(e.quantity) : null,
    unit: e.unit,
    expenseDate: e.expenseDate.toISOString(),
    paymentMode: e.paymentMode,
    notes: e.notes,
    recordedBy: e.recordedBy,
    createdAt: e.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    await requireAdminApiSession();
    const { searchParams } = new URL(request.url);
    const period = (searchParams.get("period") || "all") as ExpensePeriod;
    const category = searchParams.get("category")?.trim();
    const search = searchParams.get("search")?.trim().toLowerCase();

    const rows = await prisma.expense.findMany({
      orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
    });

    const allExpenses = rows.map(serializeExpense);
    const summary = summarizeExpenses(allExpenses);

    const filtered = allExpenses.filter((item) => {
      if (!matchesPeriod(item.expenseDate, period)) return false;
      if (category && category !== "ALL" && item.category !== category) return false;
      if (search) {
        const hay = `${item.title} ${item.notes || ""} ${item.paymentMode || ""} ${item.recordedBy || ""}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const filteredTotal = filtered.reduce((sum, e) => sum + e.amount, 0);

    return NextResponse.json({
      expenses: filtered,
      summary,
      filteredTotal,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminApiSession();
    const body = await request.json();
    const data = expenseCreateSchema.parse(body);

    const created = await prisma.expense.create({
      data: {
        title: sanitizeText(data.title),
        category: data.category,
        amount: data.amount,
        quantity: data.quantity ?? null,
        unit: data.unit ? sanitizeText(data.unit) : null,
        expenseDate: parseExpenseDateInput(data.expenseDate),
        paymentMode: data.paymentMode ? sanitizeText(data.paymentMode) : null,
        notes: data.notes ? sanitizeText(data.notes) : null,
        recordedBy: session.user?.name || session.user?.email || "Admin",
      },
    });

    return NextResponse.json(
      { expense: serializeExpense(created) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
