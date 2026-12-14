import { prisma } from "@/lib/prisma";
import { AdminEnquiriesClient } from "@/components/admin/AdminEnquiriesClient";

export default async function AdminEnquiriesPage() {
  const [enquiries, contacts] = await Promise.all([
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <AdminEnquiriesClient
      initialEnquiries={enquiries.map((e) => ({
        id: e.id,
        name: e.name,
        phone: e.phone,
        email: e.email,
        enquiryType: e.enquiryType,
        requestedProductName: e.requestedProductName,
        quantityKg: e.quantityKg ? Number(e.quantityKg) : null,
        expectedDelivery: e.expectedDelivery,
        message: e.message,
        whatsappUrl: e.whatsappUrl,
        status: e.status,
        createdAt: e.createdAt.toISOString(),
      }))}
      initialContacts={contacts.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        subject: c.subject,
        message: c.message,
        isRead: c.isRead,
        status: c.status,
        createdAt: c.createdAt.toISOString(),
      }))}
    />
  );
}
