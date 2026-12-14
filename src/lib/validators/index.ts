import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z
    .string()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens")
    .optional(),
  categoryId: z.string().min(1),
  productType: z.enum(["MUSHROOM", "FISH", "ORGANIC_AGRI"]),
  shortDescription: z.string().min(5).max(320),
  description: z.string().min(10),
  pricePerKg: z.coerce.number().positive(),
  minOrderKg: z.coerce.number().positive().default(0.5),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  seoTitle: z.string().max(180).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),

  // Mushroom attributes
  variety: z.string().max(120).optional().nullable(),
  growingMethod: z.string().max(160).optional().nullable(),
  freshnessInfo: z.string().max(255).optional().nullable(),
  shelfLifeDays: z.coerce.number().int().positive().optional().nullable(),
  harvestDate: z.string().optional().nullable(),

  // Fish attributes
  species: z.string().max(120).optional().nullable(),
  sizeOrGrade: z.string().max(100).optional().nullable(),
  waterSource: z.string().max(140).optional().nullable(),
  catchDate: z.string().optional().nullable(),
  cleaningOptions: z.string().max(255).optional().nullable(),

  // Initial inventory & image
  stockKg: z.coerce.number().min(0).default(0),
  lowStockThresholdKg: z.coerce.number().min(0).default(10),
  batchCode: z.string().max(80).optional().nullable(),
  imageUrl: z.string().min(1).optional(),
  imagePublicId: z.string().optional().nullable(),
});

export const productUpdateSchema = productSchema.partial();

export const inventoryAdjustSchema = z.object({
  productId: z.string().min(1),
  adjustmentType: z.enum(["SET", "ADD", "SUBTRACT"]),
  quantityKg: z.coerce.number().min(0),
  harvestDate: z.string().optional().nullable(),
  lowStockThresholdKg: z.coerce.number().min(0).optional(),
  batchCode: z.string().max(80).optional().nullable(),
  notes: z.string().max(255).optional().nullable(),
});

export const createOrderSchema = z.object({
  customerName: z.string().min(2).max(140),
  customerPhone: z.string().min(7).max(30),
  customerEmail: z.string().email().optional().or(z.literal("")),
  deliveryAddress: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  customerType: z.enum(["RETAIL", "WHOLESALE"]).default("RETAIL"),
  orderChannel: z.enum(["WEBSITE", "WHATSAPP", "ADMIN"]).default("WEBSITE"),
  expectedDeliveryDate: z.string().optional().nullable(),
  discount: z.coerce.number().min(0).default(0),
  notes: z.string().max(1000).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantityKg: z.coerce.number().positive(),
      })
    )
    .min(1, "At least one product item is required"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
  ]),
  notes: z.string().max(1000).optional(),
});

export const createEnquirySchema = z.object({
  name: z.string().min(2).max(140),
  phone: z.string().min(7).max(30),
  email: z.string().email().optional().or(z.literal("")),
  productId: z.string().optional().nullable(),
  requestedProductName: z.string().max(180).optional().nullable(),
  enquiryType: z
    .enum(["RETAIL_WHATSAPP", "WHOLESALE", "BULK_ORDER"])
    .default("RETAIL_WHATSAPP"),
  quantityKg: z.coerce.number().positive().optional().nullable(),
  expectedDelivery: z.string().max(100).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "CONVERTED", "CLOSED"]),
});

export const createContactSchema = z.object({
  name: z.string().min(2).max(140),
  email: z.string().email(),
  phone: z.string().max(30).optional().or(z.literal("")),
  subject: z.string().min(3).max(200),
  message: z.string().min(5).max(3000),
});

export const updateContactStatusSchema = z.object({
  status: z.enum(["NEW", "REPLIED", "ARCHIVED"]),
  isRead: z.boolean().optional(),
});

export const updateSettingsSchema = z.object({
  companyName: z.string().min(2).max(160),
  tagline: z.string().min(2).max(255),
  email: z.string().email(),
  phone: z.string().min(5).max(30),
  whatsappNumber: z.string().min(8).max(30),
  address: z.string().min(5).max(500),
  cityState: z.string().min(2).max(160),
  businessHours: z.string().min(2).max(160),
  announcementText: z.string().max(300),
  announcementActive: z.boolean(),
});
