"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Loader2, Lock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@shroombari.com");
  const [password, setPassword] = useState("Admin@12345");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please check your credentials.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F0] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#245C3A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Storefront
        </Link>

        <div className="rounded-3xl border border-[#E2DEC9] bg-white p-8 shadow-lg space-y-6">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-full bg-white shadow-sm shrink-0">
              <Image
                src="/images/shroombari-logo.png"
                alt="ShroomBari Agro Pvt. Ltd."
                fill
                priority
                unoptimized
                sizes="56px"
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#18241C]">
                ShroomBari Admin
              </h1>
              <p className="text-xs text-[#53665A]">
                Protected Farm &amp; Order Management Portal
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shroombari.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 font-medium">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Sign In to Dashboard
            </Button>
          </form>

          <div className="rounded-xl bg-[#FAF8F0] border border-[#E2DEC9] p-3.5 text-xs text-[#53665A] space-y-1">
            <p className="font-bold text-[#245C3A]">Seeded Demo Access:</p>
            <p>
              Admin: <code className="font-mono">admin@shroombari.com</code> /{" "}
              <code className="font-mono">Admin@12345</code>
            </p>
            <p>
              Staff: <code className="font-mono">staff@shroombari.com</code> /{" "}
              <code className="font-mono">Staff@12345</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
