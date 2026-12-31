import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalLinkClass, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms for booking a tour or ride with Ceylon IT Tours: confirmation, prices, payment on arrival, changes and cancellation.",
  alternates: { canonical: "/terms-and-conditions" },
};

const sections: LegalSection[] = [
  {
    id: "about-these-terms",
    title: "About these terms",
    body: (
      <p>
        These terms apply when you use this website or book a tour or ride with Ceylon IT Tours (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By making a
        booking, you agree to them for yourself and everyone in your group. Please also read the page of the tour you choose. If a tour page
        says something different from these terms, the tour page applies to that tour.
      </p>
    ),
  },
  {
    id: "booking",
    title: "Making a booking",
    body: (
      <ul>
        <li>You need an account to book, and you must be at least 18 years old.</li>
        <li>Please give correct names, contact details, group size and pickup place.</li>
        <li>
          Some bookings are confirmed at once. Others are requests: we hold your places while our team checks them. Your booking is final only
          when it is marked as confirmed in your profile.
        </li>
        <li>If we cannot accept a request, we will tell you, and you will have nothing to pay.</li>
      </ul>
    ),
  },
  {
    id: "prices",
    title: "Prices and payment",
    body: (
      <>
        <ul>
          <li>
            Prices are in US dollars (USD). If you switch the website to Sri Lankan rupees (LKR), those amounts are a guide at a recent exchange
            rate, and the USD price is the price of your booking.
          </li>
          <li>Each tour shows whether its price is per person or per group.</li>
          <li>You pay nothing on this website. Unless we agree something else with you, you pay your guide on arrival, by cash or card.</li>
          <li>The price shown when you book is the price for that booking, unless you change it.</li>
          <li>
            The tour page lists what is included and what is not. Anything not listed as included, such as entrance tickets, meals or personal
            costs, is extra.
          </li>
        </ul>
        <p>If a price on the website is clearly a mistake, we will contact you before your trip. You can then accept the correct price or cancel free of charge.</p>
      </>
    ),
  },
  {
    id: "cancelling",
    title: "If you change or cancel",
    body: (
      <>
        <p>
          Each tour has its own cancellation rule, shown on the tour page. &ldquo;Free cancellation up to 48 hours before&rdquo;, for example,
          means you can cancel without charge until 48 hours before the start time. If a tour page shows no rule, ask us before you book.
        </p>
        <p>
          To change or cancel, send us a message from the booking in your profile, or contact us by phone, WhatsApp or email. Changes depend on
          which dates and vehicles are free, and may change the price.
        </p>
      </>
    ),
  },
  {
    id: "our-changes",
    title: "If we change or cancel",
    body: (
      <>
        <p>
          Weather, road closures, strikes, site closures or safety concerns can force us to change a route, a stop or a time. We will tell you
          as soon as we can and offer the closest alternative.
        </p>
        <p>
          If we have to cancel your tour, you can choose another date or cancel free of charge. We will refund anything you have already paid us
          for the part we did not provide.
        </p>
      </>
    ),
  },
  {
    id: "on-the-day",
    title: "On the day",
    body: (
      <ul>
        <li>Be ready at the pickup or meeting place on time. If you are late, we may have to shorten the tour.</li>
        <li>Follow your guide&rsquo;s safety instructions, and wear a seat belt where there is one.</li>
        <li>Temples and other religious places have dress rules. Please cover your shoulders and knees.</li>
        <li>Respect wildlife, local people and heritage sites.</li>
        <li>Your guide may stop the tour for anyone whose behaviour is dangerous, illegal or abusive.</li>
      </ul>
    ),
  },
  {
    id: "health-and-insurance",
    title: "Health, documents and insurance",
    body: (
      <ul>
        <li>Tell us before you book about any health condition or mobility need that could affect your trip.</li>
        <li>Some activities, such as rafting and climbing, need a reasonable level of fitness and have their own safety rules.</li>
        <li>You are responsible for your passport, visa and any health requirements for travelling to Sri Lanka.</li>
        <li>We strongly recommend travel insurance that covers medical care, cancellation and your planned activities.</li>
      </ul>
    ),
  },
  {
    id: "responsibility",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We will provide your tour with reasonable care. We are not responsible for losses caused by events outside our control, by your own
          actions, or by businesses we do not run, such as airlines, trains, hotels or attractions. Please look after your belongings during the
          trip.
        </p>
        <p>Nothing in these terms limits a responsibility or a consumer right that the law does not allow us to limit.</p>
      </>
    ),
  },
  {
    id: "reviews-and-website",
    title: "Reviews and using this website",
    body: (
      <ul>
        <li>Reviews must be honest and about your own trip. We may decline or remove reviews that are false, offensive or unrelated.</li>
        <li>Upload only photos that you took or have permission to use. By sending a review, you allow us to show it on our website.</li>
        <li>Keep your password private, and tell us if you think someone else has used your account.</li>
        <li>Please do not copy our text, photos or logo without permission, or try to damage or misuse the website.</li>
        <li>We try to keep the website correct, but opening times, routes and weather information can change.</li>
      </ul>
    ),
  },
  {
    id: "complaints",
    title: "Problems and the law that applies",
    body: (
      <>
        <p>
          If something goes wrong, tell your guide straight away so that we can try to fix it during the trip. If it is not settled, write to us
          with your booking details.
        </p>
        <p>
          These terms follow the laws of Sri Lanka. You keep any consumer rights that the law of the country where you live gives you.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. The version on this page on the day you book applies to your booking. To see how we use your personal
        information, read our{" "}
        <Link href="/privacy-policy" className={legalLinkClass}>
          Privacy Policy
        </Link>
        .
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro="What to expect when you book a tour or ride with us."
      updated="31 December 2026"
      sections={sections}
    />
  );
}
