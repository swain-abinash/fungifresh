export interface WhatsAppOrderInput {
  productName: string;
  quantityKg: number;
  expectedDelivery?: string;
  unitPrice?: number;
  customerName?: string;
  notes?: string;
  whatsappNumber?: string;
}

export function sanitizeWhatsappNumber(raw?: string | null): string {
  const fallback = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918260786910";
  const digits = (raw || fallback).replace(/[^\d]/g, "");
  return digits.length >= 8 ? digits : fallback.replace(/[^\d]/g, "");
}

export function buildWhatsAppOrderMessage(input: WhatsAppOrderInput): string {
  const lines = [
    "Hello FungiFresh!",
    "",
    "I would like to order:",
    "",
    `Product: ${input.productName}`,
    `Quantity: ${input.quantityKg} KG`,
  ];

  if (input.expectedDelivery?.trim()) {
    lines.push(`Expected Delivery: ${input.expectedDelivery.trim()}`);
  }
  if (typeof input.unitPrice === "number" && input.unitPrice > 0) {
    lines.push(
      `Estimated Total: INR ${(input.unitPrice * input.quantityKg).toFixed(2)}`
    );
  }
  if (input.customerName?.trim()) {
    lines.push(`Customer Name: ${input.customerName.trim()}`);
  }
  if (input.notes?.trim()) {
    lines.push(`Notes: ${input.notes.trim()}`);
  }

  lines.push("", "Please confirm availability and pricing.");
  return lines.join("\n");
}

export function buildWhatsAppUrl(input: WhatsAppOrderInput): string {
  const phone = sanitizeWhatsappNumber(input.whatsappNumber);
  const message = buildWhatsAppOrderMessage(input);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(
  whatsappNumber?: string | null,
  customMessage = "Hello FungiFresh! I would like to enquire about fresh mushrooms and freshwater fish."
): string {
  const phone = sanitizeWhatsappNumber(whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(customMessage)}`;
}

export function sanitizeCustomerPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export interface AdminReplyWhatsAppInput {
  customerName: string;
  customerPhone: string;
  productName?: string | null;
  quantityKg?: number | null;
  expectedDelivery?: string | null;
}

export function buildAdminReplyWhatsAppMessage(
  input: AdminReplyWhatsAppInput
): string {
  const greetingName = input.customerName?.trim() || "Customer";
  const productPart = input.productName?.trim()
    ? ` regarding ${input.productName.trim()}${
        input.quantityKg ? ` (${input.quantityKg} KG)` : ""
      }`
    : "";

  const lines = [
    `Hello ${greetingName},`,
    "",
    "Thank you for reaching out to FungiFresh Agro Pvt. Ltd.!",
    "",
    `We have received your enquiry${productPart}. Our team is happy to confirm today's fresh farm availability and best pricing for you.`,
    "",
    "Please share your delivery address and preferred time slot so we can confirm your dispatch.",
    "",
    "Warm regards,",
    "FungiFresh Farm Desk",
  ];

  return lines.join("\n");
}

export function buildAdminReplyWhatsAppUrl(
  input: AdminReplyWhatsAppInput
): string {
  const phone = sanitizeCustomerPhoneForWhatsApp(input.customerPhone);
  const message = buildAdminReplyWhatsAppMessage(input);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
