"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  MessageSquare,
  Wallet,
  Settings,
  LogOut,
  ExternalLink,
  Sprout,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory (kg)", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/expenses", label: "Daily Expenses", icon: Wallet },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/enquiries", label: "Enquiries & Inbox", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({
  userName,
  userRole,
}: {
  userName: string;
  userRole: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#1A442B] text-white p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="relative h-11 w-11 overflow-hidden rounded-full ring-1 ring-white/25 shadow-sm shrink-0">
              <Image
                src="/images/shroombari-mark.png"
                alt="ShroomBari Pvt. Ltd."
                fill
                priority
                unoptimized
                sizes="44px"
                className="object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-lg font-bold leading-tight">
                ShroomBari
              </p>
              <p className="text-[10px] uppercase tracking-widest text-[#A8DC8F]">
                Admin Console
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1 text-white/80 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {adminNav.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#6A9B55] text-white shadow-sm"
                    : "text-[#D4E2D8] hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
          <p className="text-xs font-bold truncate">{userName}</p>
          <p className="text-[11px] text-[#A8DC8F] font-semibold">
            Role: {userRole}
          </p>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#D4E2D8] hover:bg-white/10 hover:text-white transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          View Storefront
        </Link>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#E2DEC9] bg-[#1A442B] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Sprout className="h-5 w-5 text-[#A8DC8F]" />
          <span className="font-serif font-bold">ShroomBari Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-white/20 p-1.5"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-68 h-full shadow-2xl">{navContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </>
  );
}
