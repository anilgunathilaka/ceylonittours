import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { CopyEmailsButton, RemoveSubscriberButton } from "@/components/admin/SubscriberTools";
import { getAdminSession } from "@/lib/auth/admin";
import { getSubscribers } from "@/lib/subscribers";

export const metadata: Metadata = { title: "Subscribers", robots: { index: false, follow: false } };

const joinedOn = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Colombo" });

export default async function AdminSubscribersPage() {
  if (!(await getAdminSession())) notFound();
  const subscribers = await getSubscribers();

  return (
    <AdminShell
      title="Subscribers"
      description="Visitors who asked for trip ideas and offers in the “Stay Updated” box. When you email them, put the addresses in Bcc so they can't see each other, and remove anyone who asks to stop."
      actions={subscribers.length > 0 && <CopyEmailsButton emails={subscribers.map((s) => s.email)} />}
      narrow
    >
      {subscribers.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center text-sm text-slate">No subscribers yet.</p>
      ) : (
        <section className="rounded-3xl bg-surface px-6 py-4 shadow-card ring-1 ring-border">
          <h2 className="py-2 text-sm font-semibold text-midnight">
            {subscribers.length} {subscribers.length === 1 ? "subscriber" : "subscribers"}
          </h2>
          <ul className="divide-y divide-border">
            {subscribers.map((subscriber) => (
              <li key={subscriber.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium break-all text-midnight">{subscriber.email}</p>
                  <p className="text-xs text-slate">Joined {joinedOn.format(subscriber.createdAt)}</p>
                </div>
                <RemoveSubscriberButton id={subscriber.id} email={subscriber.email} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </AdminShell>
  );
}
