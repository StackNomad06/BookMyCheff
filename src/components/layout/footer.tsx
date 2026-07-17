import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Find Chefs", href: "/chefs" },
      { label: "How it Works", href: "/#how-it-works" },
      { label: "Become a Chef", href: "/register" },
      { label: "Pricing", href: "/chefs" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/about" },
      { label: "Blog", href: "/about" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Help Center", href: "/contact" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

const socials = [
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Youtube, href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-[var(--muted-foreground)]">
              Book world-class private chefs for weddings, birthdays, corporate events, and intimate dinners. Unforgettable culinary experiences, right at your table.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--primary)]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-6 sm:flex-row">
          <p className="text-sm text-[var(--muted-foreground)]">
            © {new Date().getFullYear()} ChefConnect. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-[var(--muted-foreground)]">
            <Link href="/terms" className="hover:text-[var(--primary)]">Terms</Link>
            <Link href="/privacy" className="hover:text-[var(--primary)]">Privacy</Link>
            <Link href="/contact" className="hover:text-[var(--primary)]">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
