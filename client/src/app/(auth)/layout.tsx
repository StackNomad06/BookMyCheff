import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { ChefHat, Quote, Star } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <p className="text-center text-xs text-[var(--muted-foreground)]">
          © {new Date().getFullYear()} ChefConnect ·{" "}
          <Link href="/terms" className="hover:text-[var(--primary)]">Terms</Link> ·{" "}
          <Link href="/privacy" className="hover:text-[var(--primary)]">Privacy</Link>
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] lg:block">
        <div className="absolute -right-16 -top-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[var(--accent)]/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2 text-white/90">
            <ChefHat className="h-6 w-6" />
            <span className="font-semibold">The chef marketplace hosts trust</span>
          </div>
          <div>
            <Quote className="h-10 w-10 text-white/40" />
            <p className="mt-4 text-2xl font-semibold leading-snug text-balance">
              ChefConnect turned our anniversary into a five-star restaurant experience — right in our own dining room.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-white/20" />
              <div>
                <p className="font-semibold">Jennifer Wallace</p>
                <div className="mt-0.5 flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-white/20 pt-6 text-center">
            <div><p className="text-2xl font-bold">1,200+</p><p className="text-xs text-white/70">Chefs</p></div>
            <div><p className="text-2xl font-bold">25k+</p><p className="text-xs text-white/70">Events</p></div>
            <div><p className="text-2xl font-bold">4.9★</p><p className="text-xs text-white/70">Rating</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
