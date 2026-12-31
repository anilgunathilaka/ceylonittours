import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { ADDRESS_DISPLAY, EMAIL, PHONE_DISPLAY, PHONE_HREF } from "@/lib/contact-details";

export type LegalSection = { id: string; title: string; body: ReactNode };

export const legalLinkClass = "font-semibold text-primary underline underline-offset-4";

/** Layout shared by the privacy policy and the terms: contents list beside numbered sections */
export function LegalPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: LegalSection[] }) {
  const all: LegalSection[] = [...sections, { id: "contact", title: "Contact us", body: <ContactDetails /> }];

  return (
    <>
      <section className="bg-primary py-16 text-white lg:py-20">
        <Container className="flex flex-col items-center gap-4 text-center">
          <h1 className="font-serif text-4xl font-semibold text-balance sm:text-5xl">{title}</h1>
          <p className="max-w-xl text-balance text-white/80">{intro}</p>
          <p className="text-sm text-white/80">Last updated: {updated}</p>
        </Container>
      </section>

      <section className="bg-ivory py-14 lg:py-20">
        <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[16rem_minmax(0,44rem)] lg:justify-center lg:gap-16">
          <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
            <ol className="flex flex-col gap-2 text-sm">
              {all.map((section, i) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="text-slate underline-offset-4 hover:text-primary hover:underline">
                    {i + 1}. {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-10">
            {all.map((section, i) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="font-serif text-2xl font-semibold text-midnight sm:text-3xl">
                  {i + 1}. {section.title}
                </h2>
                <div className="mt-4 flex flex-col gap-4 leading-relaxed text-slate [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-midnight [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function ContactDetails() {
  return (
    <>
      <p>Questions about this page? Write to us or call.</p>
      <address className="flex flex-col gap-1 not-italic">
        <strong>Ceylon IT Tours</strong>
        <span>{ADDRESS_DISPLAY}</span>
        <a href={`mailto:${EMAIL}`} className={`self-start ${legalLinkClass}`}>
          {EMAIL}
        </a>
        <a href={PHONE_HREF} className={`self-start ${legalLinkClass}`}>
          {PHONE_DISPLAY}
        </a>
      </address>
    </>
  );
}
