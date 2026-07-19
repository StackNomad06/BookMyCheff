import { FileText } from "lucide-react";

export const metadata = { title: "Terms of Service" };

const sections = [
  { t: "1. Acceptance of Terms", b: "By accessing or using ChefConnect, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform." },
  { t: "2. Use of the Platform", b: "You may use ChefConnect to discover, book, and manage private chef services. You are responsible for providing accurate information and for your conduct on the platform." },
  { t: "3. Bookings & Payments", b: "Bookings are confirmed once payment is processed. Prices are set by chefs and include the services described in each package. ChefConnect facilitates payment but is not a party to the service contract." },
  { t: "4. Cancellations & Refunds", b: "Cancellations made at least 48 hours before an event are eligible for a full refund. Later cancellations are subject to the chef's stated cancellation policy." },
  { t: "5. Chef Verification", b: "ChefConnect verifies identities and certifications to the best of its ability but does not guarantee the performance of any chef. Users engage chefs at their own discretion." },
  { t: "6. Liability", b: "To the maximum extent permitted by law, ChefConnect is not liable for any damages arising from the use of the platform or the services provided by chefs." },
  { t: "7. Changes to Terms", b: "We may update these terms from time to time. Continued use of the platform after changes constitutes acceptance of the revised terms." },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <FileText className="mx-auto mb-4 h-10 w-10 text-[var(--primary)]" />
        <h1 className="text-4xl font-bold tracking-tight">Terms of Service</h1>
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
