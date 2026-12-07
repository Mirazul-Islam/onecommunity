"use client";

import { useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { login } from "@/lib/admin-actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="password" className="field-label">Admin password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className="field" />
      </div>
      {state?.error && <p role="alert" className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-[#8a3b33]">{state.error}</p>}
      <button className="btn-primary w-full py-3.5" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />} Sign in
      </button>
    </form>
  );
}
