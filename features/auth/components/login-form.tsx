"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function onSubmit(formData: FormData) {
    setPending(true); setError(null);
    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: String(formData.get("email")), password: String(formData.get("password")) });
    if (signInError) { setError(signInError.message); setPending(false); return; }
    router.replace("/dashboard"); router.refresh();
  }
  return <form action={onSubmit} className="space-y-5"><div><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="email">Email address</label><input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-950 shadow-sm" id="email" name="email" type="email" autoComplete="email" required /></div><div><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="password">Password</label><input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-950 shadow-sm" id="password" name="password" type="password" autoComplete="current-password" required /></div>{error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700" role="alert">{error}</p>}<Button className="w-full" type="submit" disabled={pending}>{pending ? "Signing in…" : <><LogIn className="mr-2 size-4" />Sign in</>}</Button></form>;
}
