import { prisma } from "@/lib/db";

/** General messages from the contact form, answered by the team from /admin/messages. */

export const ENQUIRY_LIST_LIMIT = 200;

export type EnquiryStatus = "new" | "done";

const where = (status: EnquiryStatus) => ({ handledAt: status === "new" ? null : { not: null } });

export async function createEnquiry(input: { name: string; email: string; phone?: string; travelDate?: string; message: string }) {
  return prisma.enquiry.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      travelDate: input.travelDate ? new Date(`${input.travelDate}T00:00:00.000Z`) : undefined,
      message: input.message,
    },
  });
}

/** Newest first */
export async function getEnquiries(status: EnquiryStatus) {
  return prisma.enquiry.findMany({ where: where(status), orderBy: { createdAt: "desc" }, take: ENQUIRY_LIST_LIMIT });
}

export async function countEnquiries(status: EnquiryStatus) {
  return prisma.enquiry.count({ where: where(status) });
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus) {
  await prisma.enquiry.updateMany({ where: { id }, data: { handledAt: status === "done" ? new Date() : null } });
}
