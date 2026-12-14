import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { updateEnquiryStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;
    const body = await request.json();
    const data = updateEnquiryStatusSchema.parse(body);

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: { status: data.status },
    });

    return NextResponse.json({
      enquiry: {
        ...enquiry,
        quantityKg: enquiry.quantityKg ? Number(enquiry.quantityKg) : null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
