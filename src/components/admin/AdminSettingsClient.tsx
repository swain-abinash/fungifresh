"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { CompanySettingDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: CompanySettingDTO;
}) {
  const [form, setForm] = useState<CompanySettingDTO>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      setForm(data.settings);
      setFeedback({
        type: "success",
        text: "Company & WhatsApp settings updated in MariaDB!",
      });
    } catch (err) {
      setFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#18241C]">
          Company &amp; WhatsApp Settings
        </h1>
        <p className="text-sm text-[#53665A]">
          Configure public contact details, storefront announcement bar, and
          the WhatsApp order destination number.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E2DEC9] bg-white p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Company Name</Label>
            <Input
              required
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tagline</Label>
            <Input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Display Phone</Label>
            <Input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp Number (digits w/ country code)</Label>
            <Input
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              placeholder="919876543210"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>City / Region</Label>
            <Input
              required
              value={form.cityState}
              onChange={(e) => setForm({ ...form, cityState: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Business Hours</Label>
            <Input
              required
              value={form.businessHours}
              onChange={(e) =>
                setForm({ ...form, businessHours: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Farm &amp; Office Address</Label>
          <Textarea
            required
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="rounded-2xl bg-[#FAF8F0] border border-[#E2DEC9] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label>Top Announcement Bar Text</Label>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#245C3A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.announcementActive}
                onChange={(e) =>
                  setForm({ ...form, announcementActive: e.target.checked })
                }
                className="h-4 w-4 accent-[#245C3A]"
              />
              Show Banner
            </label>
          </div>
          <Input
            value={form.announcementText}
            onChange={(e) =>
              setForm({ ...form, announcementText: e.target.value })
            }
          />
        </div>

        {feedback && (
          <div
            className={`rounded-xl p-3 text-sm font-semibold ${
              feedback.type === "success"
                ? "bg-[#E9F1E4] text-[#1A442B]"
                : "bg-red-50 text-red-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Settings
        </Button>
      </form>
    </div>
  );
}
