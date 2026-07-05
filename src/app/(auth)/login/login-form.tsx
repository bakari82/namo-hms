"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginWithPassword, sendMagicLink, type AuthActionState } from "./actions";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [mode, setMode] = useState<"password" | "magic-link">("password");
  const [passwordState, passwordAction, passwordPending] = useActionState(
    loginWithPassword,
    initialState,
  );
  const [magicLinkState, magicLinkAction, magicLinkPending] = useActionState(
    sendMagicLink,
    initialState,
  );

  if (mode === "magic-link") {
    return (
      <form action={magicLinkAction} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="magic-email">Email</Label>
          <Input
            id="magic-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@namohospital.co.ke"
            required
          />
        </div>

        {magicLinkState.error && (
          <p className="text-sm text-namo-danger">{magicLinkState.error}</p>
        )}
        {magicLinkState.success && (
          <p className="text-sm text-namo-accent">{magicLinkState.success}</p>
        )}

        <Button type="submit" className="w-full" disabled={magicLinkPending}>
          {magicLinkPending ? "Sending link…" : "Send magic link"}
        </Button>

        <button
          type="button"
          onClick={() => setMode("password")}
          className="w-full text-center text-sm text-namo-neutral-mid hover:text-namo-primary"
        >
          Back to password sign-in
        </button>
      </form>
    );
  }

  return (
    <form action={passwordAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@namohospital.co.ke"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>

      {passwordState.error && <p className="text-sm text-namo-danger">{passwordState.error}</p>}

      <Button type="submit" className="w-full" disabled={passwordPending}>
        {passwordPending ? "Signing in…" : "Sign in"}
      </Button>

      <button
        type="button"
        onClick={() => setMode("magic-link")}
        className="w-full text-center text-sm text-namo-neutral-mid hover:text-namo-primary"
      >
        Sign in with a magic link instead
      </button>
    </form>
  );
}
