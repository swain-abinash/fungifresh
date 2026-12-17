"use client";

import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  AlertTriangle,
  IndianRupee,
  MessageSquare,
  Package,
  ShoppingCart,
  Users,
  ArrowRight,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatINR } from "@/lib/utils";

export interface AnalyticsPayload {
  kpis: {
    totalProducts: number;
    totalOrders: number;
    totalCustomers: number;
    totalRevenue: number;
    lowStockCount: number;
    newEnquiries: number;
    unreadMessages: number;
    mushroomTotalRevenue: number;
    fishTotalRevenue: number;
    dailyExpenses: number;
    weeklyExpenses: number;
    monthlyExpenses: number;
    annualExpenses: number;
  };
  lowStockProducts: {
    productId: string;
    name: string;
    slug: string;
    productType: string;
    stockKg: number;
    lowStockThresholdKg: number;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    status: string;
    orderChannel: string;
    totalAmount: number;
    itemCount: number;
    createdAt: string;
  }[];
  salesChart: {
    date: string;
    mushroomRevenue: number;
    fishRevenue: number;
    total: number;
  }[];
}

export function DashboardOverviewClient({
  data,
}: {
  data: AnalyticsPayload;
}) {
  const { kpis, lowStockProducts, recentOrders, salesChart } = data;

  const statCards = [
    {
      label: "Total Revenue",
      value: formatINR(kpis.totalRevenue),
      sub: `Mushrooms: ${formatINR(kpis.mushroomTotalRevenue)} · Fish: ${formatINR(kpis.fishTotalRevenue)}`,
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: String(kpis.totalOrders),
      sub: `${kpis.newEnquiries} new WhatsApp/Bulk enquiries`,
      icon: ShoppingCart,
    },
    {
      label: "Active Products",
      value: String(kpis.totalProducts),
      sub: `${kpis.lowStockCount} low-stock alerts`,
      icon: Package,
    },
    {
      label: "Customers",
      value: String(kpis.totalCustomers),
      sub: `${kpis.unreadMessages} unread contact messages`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#18241C]">
            Farm Operations Overview
          </h1>
          <p className="text-sm text-[#53665A]">
            Live metrics powered by MariaDB &amp; Prisma across Mushrooms and
            Freshwater Fish.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/expenses">Daily Expenses</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/inventory">Manage Stock (kg)</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/products">Add Product</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#53665A]">
                  {card.label}
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9F1E4] text-[#245C3A]">
                  <card.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#18241C]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#6A9B55] font-medium">
                {card.sub}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Expense Summary Strip */}
      <Card className="border-[#D8D3B8] bg-[#FAF8F0]/70">
        <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#245C3A] text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#53665A]">
                Farm Expense Ledger
              </p>
              <p className="text-sm font-semibold text-[#18241C]">
                Live daily-to-annual spend tracking
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 lg:max-w-2xl">
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#53665A]">Today</p>
              <p className="font-bold text-[#18241C]">{formatINR(kpis.dailyExpenses)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#53665A]">This Week</p>
              <p className="font-bold text-[#18241C]">{formatINR(kpis.weeklyExpenses)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#53665A]">This Month</p>
              <p className="font-bold text-[#18241C]">{formatINR(kpis.monthlyExpenses)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#53665A]">This Year</p>
              <p className="font-bold text-[#245C3A]">{formatINR(kpis.annualExpenses)}</p>
            </div>
          </div>

          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href="/admin/expenses">
              Track Daily Expenses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Sales Analytics Chart & Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>7-Day Revenue Analytics (Mushrooms vs. Fresh Fish)</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE0" />
                <XAxis dataKey="date" stroke="#53665A" fontSize={12} />
                <YAxis stroke="#53665A" fontSize={12} />
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E2DEC9",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="mushroomRevenue"
                  name="Mushrooms (INR)"
                  fill="#245C3A"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="fishRevenue"
                  name="Fresh Fish (INR)"
                  fill="#6A9B55"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Low-Stock Alerts
            </CardTitle>
            <Badge variant="earth">{lowStockProducts.length}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-[#53665A]">
                All mushroom and fish batches are well stocked.
              </p>
            ) : (
              lowStockProducts.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#18241C]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#53665A]">
                      Threshold: {item.lowStockThresholdKg} kg
                    </p>
                  </div>
                  <Badge variant="danger">{item.stockKg} kg</Badge>
                </div>
              ))
            )}
            <Button asChild variant="outline" size="sm" className="w-full mt-2">
              <Link href="/admin/inventory">
                Restock Inventory
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Quick Inbox */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Farm Orders</CardTitle>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/enquiries">
                <MessageSquare className="h-4 w-4" />
                Enquiries ({kpis.newEnquiries})
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/orders">All Orders</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#EFECE0] text-left text-xs uppercase text-[#53665A]">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Channel</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE0]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F0]">
                    <td className="py-3 pr-4 font-mono font-bold text-[#245C3A]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold">{order.customerName}</p>
                      <p className="text-xs text-[#53665A]">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">{order.orderChannel}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant={
                          order.status === "DELIVERED"
                            ? "leaf"
                            : order.status === "CANCELLED"
                              ? "danger"
                              : "default"
                        }
                      >
                        {order.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#53665A]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3 text-right font-bold">
                      {formatINR(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
