"use client";

import { useState } from "react";
import { MessageCircle, Mail, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { buildAdminReplyWhatsAppUrl } from "@/lib/whatsapp";

export interface AdminEnquiryDTO {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  enquiryType: string;
  requestedProductName: string | null;
  quantityKg: number | null;
  expectedDelivery: string | null;
  message: string | null;
  whatsappUrl: string | null;
  status: string;
  createdAt: string;
}

export interface AdminContactDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  status: string;
  createdAt: string;
}

export function AdminEnquiriesClient({
  initialEnquiries,
  initialContacts,
}: {
  initialEnquiries: AdminEnquiryDTO[];
  initialContacts: AdminContactDTO[];
}) {
  const [tab, setTab] = useState<"enquiries" | "contacts">("enquiries");
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [contacts, setContacts] = useState(initialContacts);

  async function updateEnquiryStatus(id: string, status: string) {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e))
      );
    }
  }

  async function updateContactStatus(id: string, status: string) {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, isRead: true }),
    });
    if (res.ok) {
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, isRead: true } : c))
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#18241C]">
          Enquiries &amp; Contact Inbox
        </h1>
        <p className="text-sm text-[#53665A]">
          Manage WhatsApp product orders, B2B wholesale enquiries, and contact
          form messages.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("enquiries")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
            tab === "enquiries"
              ? "bg-[#245C3A] text-white"
              : "bg-white border border-[#E2DEC9] text-[#53665A]"
          }`}
        >
          <Building2 className="h-4 w-4" />
          WhatsApp &amp; Wholesale Enquiries ({enquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("contacts")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
            tab === "contacts"
              ? "bg-[#245C3A] text-white"
              : "bg-white border border-[#E2DEC9] text-[#53665A]"
          }`}
        >
          <Mail className="h-4 w-4" />
          Contact Messages ({contacts.length})
        </button>
      </div>

      {tab === "enquiries" ? (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-[#E2DEC9] bg-white p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      enq.enquiryType === "WHOLESALE" ? "forest" : "leaf"
                    }
                  >
                    {enq.enquiryType}
                  </Badge>
                  <span className="text-xs text-[#53665A]">
                    {formatDate(enq.createdAt)}
                  </span>
                </div>
                <p className="font-bold text-base text-[#18241C]">
                  {enq.name} ·{" "}
                  <span className="font-mono text-sm text-[#245C3A]">
                    {enq.phone}
                  </span>
                </p>
                <p className="text-sm font-semibold text-[#384A3E]">
                  {enq.requestedProductName || "General Enquiry"}
                  {enq.quantityKg ? ` — ${enq.quantityKg} kg` : ""}
                  {enq.expectedDelivery ? ` (${enq.expectedDelivery})` : ""}
                </p>
                {enq.message && (
                  <p className="text-sm text-[#53665A]">{enq.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {enq.phone && (
                  <a
                    href={buildAdminReplyWhatsAppUrl({
                      customerName: enq.name,
                      customerPhone: enq.phone,
                      productName: enq.requestedProductName,
                      quantityKg: enq.quantityKg,
                      expectedDelivery: enq.expectedDelivery,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8B4C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#18703D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply WhatsApp
                  </a>
                )}
                <select
                  value={enq.status}
                  onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                  className="h-9 rounded-xl border border-[#D8D3BC] bg-white px-3 text-xs font-bold"
                >
                  {["NEW", "CONTACTED", "QUOTED", "CONVERTED", "CLOSED"].map(
                    (st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {contacts.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl border border-[#E2DEC9] bg-white p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant={msg.isRead ? "outline" : "forest"}>
                    {msg.isRead ? "Read" : "Unread"}
                  </Badge>
                  <span className="text-xs text-[#53665A]">
                    {formatDate(msg.createdAt)}
                  </span>
                </div>
                <p className="font-bold text-[#18241C]">{msg.subject}</p>
                <p className="text-xs font-semibold text-[#245C3A]">
                  {msg.name} · {msg.email} {msg.phone ? `· ${msg.phone}` : ""}
                </p>
                <p className="text-sm text-[#53665A]">{msg.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {msg.phone && (
                  <a
                    href={buildAdminReplyWhatsAppUrl({
                      customerName: msg.name,
                      customerPhone: msg.phone,
                      productName: msg.subject,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8B4C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#18703D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply WhatsApp
                  </a>
                )}
                <select
                  value={msg.status}
                  onChange={(e) => updateContactStatus(msg.id, e.target.value)}
                  className="h-9 rounded-xl border border-[#D8D3BC] bg-white px-3 text-xs font-bold shrink-0"
                >
                  {["NEW", "REPLIED", "ARCHIVED"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
