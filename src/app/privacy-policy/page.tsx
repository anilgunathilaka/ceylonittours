import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalLinkClass, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal information Ceylon IT Tours collects, why we need it, who we share it with and how to have it corrected or deleted.",
  alternates: { canonical: "/privacy-policy" },
};

// Describes what the site really stores and which services it uses. Update it when either changes,
// for example when analytics or online payment is added.
const sections: LegalSection[] = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>We collect the information you give us:</p>
        <ul>
          <li>
            <strong>Your account:</strong> your name, email address, phone number if you add one, and password. We store your password only in
            scrambled (hashed) form, so we cannot read it.
          </li>
          <li>
            <strong>Google sign-in:</strong> if you sign in with Google, we receive your name, email address and profile photo from Google. We
            never see your Google password.
          </li>
          <li>
            <strong>Bookings:</strong> your name, email address, phone number, tour, travel date, group size, guide language, pickup place, your
            answers to the booking questions, and any messages you send us about the booking.
          </li>
          <li>
            <strong>Enquiries:</strong> the details and message you enter in our contact form, or send by email, phone or WhatsApp.
          </li>
          <li>
            <strong>Reviews:</strong> your rating, comments, photos, and country if you add it.
          </li>
          <li>
            <strong>Wishlist:</strong> the tours you save while signed in.
          </li>
          <li>
            <strong>Trip ideas and offers:</strong> your email address, if you ask to receive them.
          </li>
        </ul>
        <p>
          We do not take card or bank details on this website. We count how many times each tour page is viewed, but not who viewed it. Our
          servers may also use your internet (IP) address for a short time to keep the site secure.
        </p>
        <p>
          Please only tell us about health, diet or mobility needs if they matter for your trip. If you give us details about other people in
          your group, please make sure they agree.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use your information",
    body: (
      <>
        <ul>
          <li>To take, confirm and run your booking</li>
          <li>To answer your questions and contact you about your trip</li>
          <li>To run your account and wishlist</li>
          <li>To check reviews and show them on the tour page</li>
          <li>To send trip ideas and offers, if you asked for them</li>
          <li>To keep the website secure and prevent misuse</li>
          <li>To keep the records the law requires</li>
        </ul>
        <p>We do not sell your personal information.</p>
      </>
    ),
  },
  {
    id: "reviews",
    title: "What other people can see",
    body: (
      <p>
        When we approve your review, your name, rating, comments, photos and country (if you added it) appear on the public tour page. Your
        email address, phone number and booking details are never shown there. You can ask us to remove your review at any time.
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We share only what is needed, with:</p>
        <ul>
          <li>
            <strong>People who run your trip,</strong> such as your driver guide, and hotels or activity operators when your tour includes them
          </li>
          <li>
            <strong>Companies that run our website:</strong> Hostinger (website hosting), Supabase (database and photo storage) and Resend
            (sending email)
          </li>
          <li>
            <strong>Google,</strong> if you choose to sign in with Google
          </li>
          <li>
            <strong>WhatsApp,</strong> if you choose to message us there
          </li>
          <li>
            <strong>Authorities,</strong> when the law requires it
          </li>
        </ul>
        <p>
          Some tour pages show a map from OpenStreetMap, and the weather in our home page search comes from Open-Meteo. Your browser loads these
          directly, so they receive your IP address. These companies have their own privacy policies.
        </p>
        <p>Some of these companies store information outside Sri Lanka, and possibly outside your own country.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          We use only the cookies needed to sign you in, keep you signed in and protect our forms. Your browser also remembers, until you close
          the tab, which tour pages you have opened, so that we count each visit once. It also remembers whether you chose USD or LKR prices.
        </p>
        <p>
          We do not use advertising or analytics cookies. You can block cookies in your browser, but you will not be able to sign in or book
          without them.
        </p>
      </>
    ),
  },
  {
    id: "how-long",
    title: "How long we keep it",
    body: (
      <p>
        We keep your account details while your account is open. We keep booking records and messages, including those
        from our contact form, for as long as we need them to answer you, run your trip, settle any questions about it and meet our legal and
        tax duties. After that, we delete them or remove the details that identify
        you. We keep your email address for trip ideas and offers until you ask us to stop.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        The website uses an encrypted (HTTPS) connection, passwords are stored in hashed form, and only our authorised team can open booking
        records. No website can promise complete security, so please use a strong password that you do not use anywhere else.
      </p>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices",
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>Tell you what information we hold about you and give you a copy</li>
          <li>Correct anything that is wrong</li>
          <li>Delete your account and information, unless the law requires us to keep some of it</li>
          <li>Stop sending you trip ideas and offers</li>
        </ul>
        <p>
          Contact us using the details below. We may need to check that the request comes from you. You may have more rights under the law where
          you live, including the right to complain to your data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Children are welcome on our tours, but an adult must make the booking. We do not knowingly let children open accounts. If you think a
        child has given us their information, please tell us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change how we use your information, we will update this page and the date at the top. Our{" "}
        <Link href="/terms-and-conditions" className={legalLinkClass}>
          Terms &amp; Conditions
        </Link>{" "}
        cover bookings and the use of this website.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="What we collect, why we need it, and the choices you have."
      updated="31 December 2026"
      sections={sections}
    />
  );
}
