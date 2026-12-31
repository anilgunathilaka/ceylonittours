"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/admin";
import { setEnquiryStatus } from "@/lib/enquiries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mark a contact form message as done, or move it back to new. */
export async function setEnquiryStatusAction(formData: FormData) {
  if (!(await getAdminSession())) return;

  const id = formData.get("id");
  const status = formData.get("status");
  if (typeof id !== "string" || !UUID.test(id)) return;
  if (status !== "new" && status !== "done") return;

  await setEnquiryStatus(id, status);
  // The layout holds the unread count in the menu
  revalidatePath("/admin", "layout");
}
