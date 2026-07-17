import { ShieldCheck } from "lucide-react";

export const metadata = { title: "Privacy Policy" };

const sections = [
  { t: "1. Information We Collect", b: "We collect information you provide (name, email, location, payment details) and data generated through your use of the platform, such as bookings, favorites, and reviews." },
  { t: "2. How We Use Your Data", b: "We use your data to operate the platform, process bookings, improve our services, and communicate with you about your account and relevant offers." },
  { t: "3. Sharing with Chefs", b: "When you book a chef, we share the information necessary for them to fulfill your event (name, contact, menu preferences, location, date, and guest count)." },
  { t: "4. Payment Security", b: "Payment information is processed by PCI-compliant providers. We never store full card numbers on our servers." },
  { t: "5. Cookies & Analytics", b: "We use cookies and similar technologies to remember preferences and understand usage. You can control cookie settings in your browser." },
  { t: "6. Your Rights", b: "You may request access to, correction of, or deletion of your personal data at any time through your account settings or by contacting us." },
  { t: "7. Contact", b: "Questions about this policy? Email privacy@chefconnect.com and we'll respond within 30 days." },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-[var(--primary)]" />
        <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">Last updated: January 2026</p>
      </div>
      <div className="mt-10 space-y-6">
        {sections.map((s) => (
          <section key={s.t}>
            <h2 className="text-lg font-semibold">{s.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{s.b}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
