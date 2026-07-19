"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";

export default function VerifyOtpPage() {
  const router = useRouter();
  const params = useSearchParams();
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const [otp, setOtp] = React.useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [seconds, setSeconds] = React.useState(45);
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);

  React.useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleChange = (i: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[i] = value;
    setOtp(next);
    if (value && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  React.useEffect(() => {
    const email = params.get("email");
    if (!email) router.replace("/register");
  }, [params, router]);

  const verify = async () => {
    setLoading(true);
    setError("");
    try {
      const email = params.get("email")!;
      await verifyOtp(email, otp.join(""));
      router.push("/dashboard");
    } catch {
      setError("Invalid verification code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const complete = otp.every((d) => d !== "");

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]">
        <ShieldCheck className="h-7 w-7 text-[var(--primary)]" />
      </div>
      <h1 className="text-2xl font-bold">Verify your account</h1>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Enter the 6-digit code we sent to your email.
      </p>

      <div className="mt-8 flex justify-center gap-2 sm:gap-3">
        {otp.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            maxLength={1}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKey(i, e)}
            className="h-14 w-11 rounded-xl border border-[var(--input)] bg-[var(--card)] text-center text-xl font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)] sm:w-12"
          />
        ))}
      </div>

      {error && <p className="mt-4 text-xs text-[var(--error)]">{error}</p>}
      <Button className="mt-4 w-full" disabled={!complete || loading} onClick={verify}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Verify & Continue
      </Button>

      <p className="mt-5 text-sm text-[var(--muted-foreground)]">
        Didn&apos;t receive the code?{" "}
        {seconds > 0 ? (
          <span>Resend in {seconds}s</span>
        ) : (
          <button onClick={() => setSeconds(45)} className="font-semibold text-[var(--primary)] hover:underline">
            Resend code
          </button>
        )}
      </p>
    </div>
  );
}
