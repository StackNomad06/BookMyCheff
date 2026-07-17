"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ChefHat, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SocialLogin } from "@/components/auth/social-login";
import { useAuthStore } from "@/store/auth-store";
import { UserRole } from "@/types";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "At least 6 characters"),
    confirm: z.string(),
    terms: z.boolean().refine((v) => v, "You must accept the terms"),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useAuthStore((s) => s.register);
  const [role, setRole] = React.useState<UserRole>("customer");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { terms: false } });
  // eslint-disable-next-line react-hooks/incompatible-library
  const terms = watch("terms");

  const onSubmit = async (v: FormValues) => {
    await registerUser(v.name, v.email, v.password, role);
    router.push("/verify-otp");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Join ChefConnect in less than a minute.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {([
          { value: "customer", label: "I'm a Customer", icon: User, desc: "Book chefs" },
          { value: "chef", label: "I'm a Chef", icon: ChefHat, desc: "Offer services" },
        ] as const).map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setRole(r.value)}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
              role === r.value
                ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                : "border-[var(--border)] hover:border-[var(--muted-foreground)]"
            )}
          >
            <r.icon className={cn("h-5 w-5", role === r.value && "text-[var(--primary)]")} />
            <div>
              <p className="text-sm font-semibold">{r.label}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{r.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Alex Johnson" {...register("name")} />
          {errors.name && <p className="text-xs text-[var(--error)]">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-xs text-[var(--error)]">{errors.email.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && <p className="text-xs text-[var(--error)]">{errors.password.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">Confirm</Label>
            <Input id="confirm" type="password" placeholder="••••••••" {...register("confirm")} />
            {errors.confirm && <p className="text-xs text-[var(--error)]">{errors.confirm.message}</p>}
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Checkbox id="terms" checked={terms} onCheckedChange={(v) => setValue("terms", Boolean(v), { shouldValidate: true })} />
          <Label htmlFor="terms" className="text-sm font-normal leading-relaxed text-[var(--muted-foreground)]">
            I agree to the{" "}
            <Link href="/terms" className="text-[var(--primary)] hover:underline">Terms</Link> and{" "}
            <Link href="/privacy" className="text-[var(--primary)] hover:underline">Privacy Policy</Link>.
          </Label>
        </div>
        {errors.terms && <p className="text-xs text-[var(--error)]">{errors.terms.message}</p>}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </Button>
      </form>

      <div className="mt-6"><SocialLogin /></div>

      <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[var(--primary)] hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
