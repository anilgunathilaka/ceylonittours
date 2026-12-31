import { prisma } from "@/lib/db";

/** People who asked for trip ideas and offers in the footer, listed in /admin/subscribers. */

/** Returns true when the address is new, false when it was already on the list */
export async function addSubscriber(email: string) {
  const { count } = await prisma.subscriber.createMany({ data: [{ email: email.trim().toLowerCase() }], skipDuplicates: true });
  return count > 0;
}

/** Newest first */
export async function getSubscribers() {
  return prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
}

export async function removeSubscriber(id: string) {
  await prisma.subscriber.deleteMany({ where: { id } });
}
