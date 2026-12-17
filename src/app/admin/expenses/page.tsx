import { prisma } from "@/lib/prisma";
import { AdminExpensesClient } from "@/components/admin/AdminExpensesClient";
import type { ExpenseCategoryValue, ExpenseDTO } from "@/lib/expenses";

export const dynamic = "force-dynamic";

export default async function AdminExpensesPage() {
  const rows = await prisma.expense.findMany({
    orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
  });

  const formatted: ExpenseDTO[] = rows.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category as ExpenseCategoryValue,
    amount: Number(e.amount),
    quantity: e.quantity !== null ? Number(e.quantity) : null,
    unit: e.unit,
    expenseDate: e.expenseDate.toISOString(),
    paymentMode: e.paymentMode,
    notes: e.notes,
    recordedBy: e.recordedBy,
    createdAt: e.createdAt.toISOString(),
  }));

  return <AdminExpensesClient initialExpenses={formatted} />;
}
