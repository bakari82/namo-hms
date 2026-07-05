import type { Metadata } from "next";
import { HOSPITAL_LOCATION, HOSPITAL_NAME } from "@/lib/constants";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: `Sign in — ${HOSPITAL_NAME}`,
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-namo-surface px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-card bg-namo-primary text-lg font-bold text-white">
            N
          </div>
          <h1 className="text-2xl font-bold text-namo-neutral-dark">NAMO HMS</h1>
          <p className="mt-1 text-sm text-namo-neutral-mid">
            {HOSPITAL_NAME} — {HOSPITAL_LOCATION}
          </p>
        </div>

        <div className="rounded-card border border-namo-border bg-namo-card p-6 shadow-sm">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-namo-neutral-mid">
          Accounts are provisioned by hospital administration.
          <br />
          Contact your administrator if you need access.
        </p>
      </div>
    </div>
  );
}
