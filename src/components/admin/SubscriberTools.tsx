"use client";

import { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { removeSubscriberAction } from "@/app/admin/subscribers/actions";

/** Copies every address, comma separated, ready to paste into an email's Bcc field */
export function CopyEmailsButton({ emails }: { emails: string[] }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(emails.join(", "));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 4000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-dark"
    >
      {status === "copied" ? <Check size={15} /> : <Copy size={15} />}
      <span role="status">{status === "copied" ? "Copied" : status === "failed" ? "Could not copy" : "Copy all emails"}</span>
    </button>
  );
}

export function RemoveSubscriberButton({ id, email }: { id: string; email: string }) {
  return (
    <form
      action={removeSubscriberAction}
      onSubmit={(event) => {
        if (!window.confirm(`Remove ${email} from the list? This can't be undone.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button aria-label={`Remove ${email}`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent-dark hover:bg-accent/5">
        <Trash2 size={15} /> Remove
      </button>
    </form>
  );
}
