import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-brand-ink">
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12">
        <BrandMark tone="on-dark" size="lg" />
        <div className="mt-8 w-full max-w-sm rounded-3xl bg-card p-6 shadow-card">
          <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
            Ops
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">
            The truck&apos;s schedule, sales, and prep in one place.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
