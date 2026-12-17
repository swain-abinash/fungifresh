import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requireAdminApiSession } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-utils";
import { getConfiguredCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  try {
    await requireAdminApiSession();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ApiError("Please provide an image file", 400);
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new ApiError("Only JPG, PNG, and WebP images are supported", 400);
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new ApiError("Image size must be 5 MB or less", 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (isCloudinaryConfigured()) {
      const cld = getConfiguredCloudinary();
      const uploaded = await new Promise<{
        secure_url: string;
        public_id: string;
      }>((resolve, reject) => {
        const stream = cld.uploader.upload_stream(
          {
            folder: "shroombari/products",
            resource_type: "image",
          },
          (error, result) => {
            if (error || !result) return reject(error || new Error("Upload failed"));
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          }
        );
        stream.end(buffer);
      });

      return NextResponse.json({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        storage: "cloudinary",
      });
    }

    if (process.env.VERCEL) {
      throw new ApiError(
        "Cloudinary environment variables are not configured for production uploads. Please configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET or paste an image URL.",
        400
      );
    }

    // Zero-cost local fallback when Cloudinary keys are not yet configured
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const safeName = `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const fullPath = path.join(uploadDir, safeName);
    await writeFile(fullPath, buffer);

    return NextResponse.json({
      url: `/uploads/${safeName}`,
      publicId: null,
      storage: "local",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
