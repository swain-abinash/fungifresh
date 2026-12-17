import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError, sanitizeText } from "@/lib/api-utils";
import {
  expenseUpdateSchema,
  parseExpenseDateInput,
  type ExpenseCategoryValue,
  type ExpenseDTO,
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;
    const body = await request.json();
    const data = expenseUpdateSchema.parse(body);

    const updated = await prisma.expense.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: sanitizeText(data.title) } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.amount !== undefined ? { amount: data.amount } : {}),
        ...(data.quantity !== undefined ? { quantity: data.quantity } : {}),
        ...(data.unit !== undefined
          ? { unit: data.unit ? sanitizeText(data.unit) : null }
          : {}),
        ...(data.expenseDate !== undefined
          ? { expenseDate: parseExpenseDateInput(data.expenseDate) }
          : {}),
        ...(data.paymentMode !== undefined
          ? { paymentMode: data.paymentMode ? sanitizeText(data.paymentMode) : null }
          : {}),
        ...(data.notes !== undefined
          ? { notes: data.notes ? sanitizeText(data.notes) : null }
          : {}),
      },
    });

    return NextResponse.json({ expense: serializeExpense(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;

    await prisma.expense.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
