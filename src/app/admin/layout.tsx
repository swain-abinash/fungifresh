import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session?.user || (role !== "ADMIN" && role !== "STAFF")) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#FAF8F0] lg:flex">
      <AdminSidebar
        userName={session.user.name || "FungiFresh Admin"}
        userRole={role}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
