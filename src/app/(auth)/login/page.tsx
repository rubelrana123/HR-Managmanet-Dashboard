import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen">
      <section className="hidden flex-1 flex-col justify-between bg-gradient-to-br from-banner-start to-banner-end p-12 text-on-banner lg:flex">
        <span className="text-xl font-bold">RootTop HR</span>
        <div className="max-w-md">
          <h1 className="text-3xl font-bold leading-tight">Attendance, leave and payroll in one place.</h1>
          <p className="mt-3 text-sm opacity-90">Sign in with the account your company administrator created for you.</p>
        </div>
        <span className="text-xs opacity-75">© {new Date().getFullYear()} RootTop</span>
      </section>
      <section className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-lg bg-surface p-8">
          <h2 className="text-xl font-bold text-ink">Welcome Back</h2>
          <p className="mb-6 mt-1 text-sm text-ink-muted">Sign in to your RootTop HR account</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
