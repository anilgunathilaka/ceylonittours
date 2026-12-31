import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Check, Mail, Phone, Undo2 } from "lucide-react";
import { setEnquiryStatusAction } from "@/app/admin/messages/actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth/admin";
import { formatDisplayDate } from "@/lib/date";
import { countEnquiries, ENQUIRY_LIST_LIMIT, getEnquiries } from "@/lib/enquiries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Website messages", robots: { index: false, follow: false } };

const receivedAt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

const contactLink =
  "inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline";

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getAdminSession())) notFound();
  const { status } = await searchParams;
  const current = status === "done" ? "done" : "new";
  const [enquiries, newCount, doneCount] = await Promise.all([getEnquiries(current), countEnquiries("new"), countEnquiries("done")]);
  const tabs = [
    { value: "new", label: "New", count: newCount },
    { value: "done", label: "Done", count: doneCount },
  ] as const;
  const total = current === "new" ? newCount : doneCount;

  return (
    <AdminShell
      title="Website messages"
      description="Messages sent from the contact page. Reply by email or phone, then mark the message as done. Requests for a specific tour are under All bookings."
    >
      <nav className="flex flex-wrap gap-2" aria-label="Filter messages">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={`/admin/messages?status=${tab.value}`}
            aria-current={current === tab.value ? "page" : undefined}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors",
              current === tab.value ? "bg-primary text-white ring-primary" : "bg-surface text-midnight ring-border hover:ring-primary/40",
            )}
          >
            {tab.label}
            <span className={cn("rounded-full px-2 text-xs", current === tab.value ? "bg-white/20" : "bg-midnight/5")}>{tab.count}</span>
          </Link>
        ))}
      </nav>

      {total > ENQUIRY_LIST_LIMIT && <p className="text-sm text-slate">Showing the newest {ENQUIRY_LIST_LIMIT} messages.</p>}

      {enquiries.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center text-sm text-slate">
          {current === "new" ? "No new messages." : "No messages marked as done yet."}
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {enquiries.map((enquiry) => (
            <article key={enquiry.id} className="flex flex-col gap-4 rounded-3xl bg-surface p-6 shadow-card ring-1 ring-border sm:p-7">
              <div>
                <h2 className="text-lg font-semibold break-words text-midnight">{enquiry.name}</h2>
                <p className="text-xs text-slate">Received {receivedAt.format(enquiry.createdAt)} (Sri Lanka time)</p>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <a href={`mailto:${encodeURIComponent(enquiry.email).replace("%40", "@")}?subject=${encodeURIComponent("Your message to Ceylon IT Tours")}`} className={contactLink}>
                  <Mail size={15} className="shrink-0" /> <span className="min-w-0 break-all">{enquiry.email}</span>
                </a>
                {enquiry.phone && (
                  <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`} className={contactLink}>
                    <Phone size={15} className="shrink-0" /> {enquiry.phone}
                  </a>
                )}
                {enquiry.travelDate && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-midnight">
                    <CalendarDays size={15} className="shrink-0 text-slate" /> Travel date: {formatDisplayDate(enquiry.travelDate.toISOString().slice(0, 10))}
                  </span>
                )}
              </div>

              <p className="text-sm break-words whitespace-pre-line text-midnight">{enquiry.message}</p>

              <form action={setEnquiryStatusAction} className="border-t border-border pt-4">
                <input type="hidden" name="id" value={enquiry.id} />
                {current === "new" ? (
                  <button name="status" value="done" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-dark">
                    <Check size={15} /> Mark as done
                  </button>
                ) : (
                  <button name="status" value="new" className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-midnight ring-1 ring-border hover:bg-midnight/5">
                    <Undo2 size={15} /> Move back to new
                  </button>
                )}
              </form>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
