"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/admin";
import { removeSubscriber } from "@/lib/subscribers";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Take someone off the list, e.g. when they ask to stop. */
export async function removeSubscriberAction(formData: FormData) {
  if (!(await getAdminSession())) return;
  const id = formData.get("id");
  if (typeof id !== "string" || !UUID.test(id)) return;
  await removeSubscriber(id);
  revalidatePath("/admin/subscribers");
}
