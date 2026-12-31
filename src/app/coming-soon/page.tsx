import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ADDRESS_DISPLAY, PHONE_DISPLAY, PHONE_HREF, WHATSAPP_NUMBER } from "@/lib/contact-details";

export const metadata: Metadata = {
  title: { absolute: "Ceylon IT Tours | Coming Soon" },
  description: "Our new website is coming soon. Call, WhatsApp or email Ceylon IT Tours to plan your Sri Lanka trip.",
  alternates: { canonical: "/" },
};

const EMAIL = "hello@ceylonittours.com";
const linkClass = "inline-flex items-center gap-3 underline-offset-4 hover:underline";

export default function ComingSoonPage() {
  return (
    <div className="flex min-h-svh flex-col bg-surface lg:flex-row-reverse">
      <div className="relative h-[34svh] shrink-0 lg:h-auto lg:w-[54%]">
        <Image
          src="/images/hero-image-1-sigiriya.png"
          alt="Sigiriya rock fortress at sunrise"
          fill
          preload
          // The wide photo is cropped to the panel's height, so it is drawn wider than the panel
          sizes="(min-width: 1024px) 130vw, 100vw"
          className="object-cover object-[78%_center]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-10 px-6 py-8 sm:px-12 lg:px-16 lg:py-12">
        <Image
          src="/images/Ceylon-IT-Tours.webp"
          alt="Ceylon IT Tours"
          width={1440}
          height={589}
          sizes="200px"
          className="h-14 w-auto self-start lg:h-16"
        />

        <div className="max-w-xl">
          <h1 className="font-serif text-6xl leading-none font-semibold text-logo sm:text-7xl xl:text-8xl">Coming Soon</h1>
          <p className="mt-6 text-lg leading-relaxed text-pretty text-slate">
            We&apos;re getting our new website ready. You can still plan your Sri Lanka trip with us today. Send us a
            message or give us a call.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              icon={<MessageCircle size={18} aria-hidden />}
              iconPosition="left"
            >
              WhatsApp Us
            </Button>
            <Button href={PHONE_HREF} variant="outlineDark" size="lg" icon={<Phone size={18} aria-hidden />} iconPosition="left">
              {PHONE_DISPLAY}
            </Button>
          </div>
        </div>

        <address className="flex flex-col gap-3 text-midnight not-italic">
          <a href={`mailto:${EMAIL}`} className={linkClass}>
            <Mail size={18} className="shrink-0 text-logo" aria-hidden />
            {EMAIL}
          </a>
          <span className="inline-flex items-center gap-3">
            <MapPin size={18} className="shrink-0 text-logo" aria-hidden />
            {ADDRESS_DISPLAY}
          </span>
        </address>
      </div>
    </div>
  );
}
