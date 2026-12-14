import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { updateContactStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApiSession();
    const { id } = await context.params;
    const body = await request.json();
    const data = updateContactStatusSchema.parse(body);

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: {
        status: data.status,
        isRead: data.isRead ?? true,
      },
    });

    return NextResponse.json({ message: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
