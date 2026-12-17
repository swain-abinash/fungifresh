"use client";

import { useState } from "react";
import { Loader2, MessageCircle, Send, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function ContactFormsClient({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  // General Contact Form state
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cSubject, setCSubject] = useState("");
  const [cMessage, setCMessage] = useState("");
  const [cLoading, setCLoading] = useState(false);
  const [cFeedback, setCFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Wholesale / Bulk Enquiry state
  const [wName, setWName] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wEmail, setWEmail] = useState("");
  const [wProduct, setWProduct] = useState("Pearl Oyster Mushroom & River Rohu");
  const [wQty, setWQty] = useState("25");
  const [wDelivery, setWDelivery] = useState("Weekly Recurring");
  const [wMessage, setWMessage] = useState("");
  const [wLoading, setWLoading] = useState(false);
  const [wFeedback, setWFeedback] = useState<{
    type: "success" | "error";
    text: string;
    whatsappUrl?: string;
  } | null>(null);

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    setCLoading(true);
    setCFeedback(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cName,
          email: cEmail,
          phone: cPhone,
          subject: cSubject,
          message: cMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");

      setCFeedback({
        type: "success",
        text: "Thank you! Your message has been received by the ShroomBari team.",
      });
      setCName("");
      setCEmail("");
      setCPhone("");
      setCSubject("");
      setCMessage("");
    } catch (err) {
      setCFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setCLoading(false);
    }
  }

  async function submitWholesale(e: React.FormEvent) {
    e.preventDefault();
    setWLoading(true);
    setWFeedback(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: wName,
          phone: wPhone,
          email: wEmail,
          enquiryType: "WHOLESALE",
          requestedProductName: wProduct,
          quantityKg: Number(wQty) || 20,
          expectedDelivery: wDelivery,
          message: wMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit enquiry");

      setWFeedback({
        type: "success",
        text: "Wholesale enquiry logged! Our B2B farm desk will get back to you with contract rates.",
        whatsappUrl: data.whatsappUrl,
      });
      setWName("");
      setWPhone("");
      setWEmail("");
      setWMessage("");
    } catch (err) {
      setWFeedback({ type: "error", text: (err as Error).message });
    } finally {
      setWLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* General Contact Message Form */}
      <div className="rounded-3xl border border-[#E2DEC9] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#18241C]">
            Send Us a Message
          </h2>
          <p className="mt-1 text-sm text-[#53665A]">
            Questions about farm visits, daily home deliveries, or nutrition?
          </p>
        </div>

        <form onSubmit={submitContact} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="cName">Full Name *</Label>
              <Input
                id="cName"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cEmail">Email *</Label>
              <Input
                id="cEmail"
                type="email"
                required
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="cPhone">Phone (Optional)</Label>
              <Input
                id="cPhone"
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cSubject">Subject *</Label>
              <Input
                id="cSubject"
                required
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value)}
                placeholder="Delivery zone / Farm visit"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cMessage">Message *</Label>
            <Textarea
              id="cMessage"
              required
              rows={4}
              value={cMessage}
              onChange={(e) => setCMessage(e.target.value)}
              placeholder="Write your question or feedback..."
            />
          </div>

          {cFeedback && (
            <div
              className={`rounded-xl p-3 text-sm font-medium ${
                cFeedback.type === "success"
                  ? "bg-[#E9F1E4] text-[#1A442B]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {cFeedback.text}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={cLoading}>
            {cLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Send Message
          </Button>
        </form>
      </div>

      {/* Wholesale & Bulk Orders Form */}
      <div
        id="wholesale"
        className="rounded-3xl border border-[#C9D8BF] bg-[#F4F8F1] p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#18241C]">
              Wholesale &amp; Bulk Enquiry
            </h2>
            <p className="mt-1 text-sm text-[#4D5E53]">
              For hotels, restaurants, catering kitchens, and supermarkets.
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#245C3A] text-white shrink-0">
            <Building2 className="h-5 w-5 text-[#A8DC8F]" />
          </div>
        </div>

        <form onSubmit={submitWholesale} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="wName">Business / Contact Name *</Label>
              <Input
                id="wName"
                required
                value={wName}
                onChange={(e) => setWName(e.target.value)}
                placeholder="Green Leaf Bistro"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wPhone">WhatsApp / Phone *</Label>
              <Input
                id="wPhone"
                required
                value={wPhone}
                onChange={(e) => setWPhone(e.target.value)}
                placeholder="+91 98201 11223"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="wEmail">Business Email</Label>
              <Input
                id="wEmail"
                type="email"
                value={wEmail}
                onChange={(e) => setWEmail(e.target.value)}
                placeholder="procurement@kitchen.in"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wQty">Estimated Quantity (kg)</Label>
              <Input
                id="wQty"
                type="number"
                min={5}
                value={wQty}
                onChange={(e) => setWQty(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="wProduct">Products Needed</Label>
              <Input
                id="wProduct"
                value={wProduct}
                onChange={(e) => setWProduct(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wDelivery">Schedule</Label>
              <select
                id="wDelivery"
                value={wDelivery}
                onChange={(e) => setWDelivery(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#D8D3BC] bg-white px-3 text-sm text-[#18241C]"
              >
                <option value="Daily Morning Supply">Daily Morning Supply</option>
                <option value="Weekly Recurring">Weekly Recurring</option>
                <option value="One-time Catering Event">
                  One-time Catering Event
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wMessage">Requirements &amp; Delivery Location</Label>
            <Textarea
              id="wMessage"
              rows={3}
              value={wMessage}
              onChange={(e) => setWMessage(e.target.value)}
              placeholder="Specify mushroom varieties, fish cuts, and delivery city..."
            />
          </div>

          {wFeedback && (
            <div
              className={`rounded-xl p-3 text-sm font-medium ${
                wFeedback.type === "success"
                  ? "bg-[#E9F1E4] text-[#1A442B]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              <p>{wFeedback.text}</p>
              {wFeedback.whatsappUrl && (
                <a
                  href={wFeedback.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 font-bold underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue on WhatsApp ({whatsappNumber})
                </a>
              )}
            </div>
          )}

          <Button type="submit" variant="secondary" className="w-full" disabled={wLoading}>
            {wLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Wholesale Enquiry
          </Button>
        </form>
      </div>
    </div>
  );
}
