import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { WHATSAPP_NUMBER } from "@/lib/contact-details";
import { cn } from "@/lib/utils";

const CHAT_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi! I'd like to know more about your Sri Lanka tours.")}`;

/** Round chat button that stays in the bottom right corner. `raised` clears a bar fixed to the bottom on phones. */
export function WhatsAppButton({ raised = false }: { raised?: boolean }) {
  return (
    <a
      href={CHAT_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className={cn(
        "fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-elevated transition-colors hover:bg-[#1eb857] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:right-6 print:hidden",
        raised ? "bottom-24 lg:bottom-6" : "bottom-4 sm:bottom-6",
      )}
    >
      <WhatsAppIcon className="h-8 w-8" aria-hidden />
    </a>
  );
}
