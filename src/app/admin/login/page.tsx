import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { LogoMark } from "@/components/art";
import { adminConfigProblem, isAdmin, safeAdminPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeAdminPath((await searchParams).next);
  if (await isAdmin()) redirect(next);
  const problem = await adminConfigProblem();
  return (
    <div className="relative overflow-hidden">
      <div className="pattern-bg absolute inset-0 opacity-60" />
      <div className="container-x relative flex min-h-[70vh] items-center justify-center py-16">
        <div className="card w-full max-w-md p-8">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-pine text-sand">
            <LogoMark className="size-10" />
          </span>
          <h1 className="mt-5 text-center text-3xl font-medium">Admin</h1>
          <p className="mt-1 mb-8 text-center text-sm text-muted">Post announcements and notify the community.</p>
          {problem ? (
            <p className="rounded-2xl border border-dashed border-gold/60 bg-gold/10 p-4 text-sm">
              <strong>Admin isn’t set up yet.</strong> {problem}
            </p>
          ) : (
            <LoginForm next={next} />
          )}
        </div>
      </div>
    </div>
  );
}
