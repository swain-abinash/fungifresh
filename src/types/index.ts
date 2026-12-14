export type ProductType = "MUSHROOM" | "FISH" | "ORGANIC_AGRI";

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  productType: ProductType;
  shortDescription: string;
  description: string;
  pricePerKg: number;
  unit: string;
  minOrderKg: number;
  isFeatured: boolean;
  isAvailable: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  variety: string | null;
  growingMethod: string | null;
  freshnessInfo: string | null;
  shelfLifeDays: number | null;
  harvestDate: string | null;
  species: string | null;
  sizeOrGrade: string | null;
  waterSource: string | null;
  catchDate: string | null;
  cleaningOptions: string | null;
  stockKg: number;
  lowStockThresholdKg: number;
  batchCode: string | null;
  images: {
    id: string;
    url: string;
    altText: string | null;
    isPrimary: boolean;
  }[];
  primaryImage: string;
}

export interface CompanySettingDTO {
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  cityState: string;
  businessHours: string;
  announcementText: string;
  announcementActive: boolean;
}
