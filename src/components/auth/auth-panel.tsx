"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { OAuthButtons } from "./oauth-buttons";
import type { AuthMethods } from "@/types/auth";

type Mode = "login" | "signup";
type View = "options" | "email" | "phone" | "otp";

type Props = {
  mode: Mode;
  methods: AuthMethods;
};

export function AuthPanel({ mode, methods }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [view, setView] = useState<View>("options");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);

  const queryError = searchParams.get("error");
  const urlError = queryError ? decodeURIComponent(queryError) : "";
  const displayError = error || urlError;

  const title = mode === "login" ? "Welcome back" : "Get started free";
  const subtitle =
    mode === "login"
      ? "Sign in to your placement pod"
      : "Create your account in seconds";

  async function handleEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const endpoint = mode === "login" ? "/api/auth/email/login" : "/api/auth/email/signup";
    const body =
      mode === "login"
        ? { email: form.get("email"), password: form.get("password") }
        : {
            name: form.get("name"),
            email: form.get("email"),
            password: form.get("password"),
          };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Authentication failed");
      return;
    }
    router.push(searchParams.get("next") || "/dashboard");
    router.refresh();
  }

  async function sendOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const phoneValue = String(form.get("phone"));
    setPhone(phoneValue);

    const res = await fetch("/api/auth/phone/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneValue }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not send code");
      return;
    }
    setOtpSent(true);
    setDevCode(data.devCode ?? null);
    setView("otp");
  }

  async function verifyOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/phone/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone,
        code: form.get("code"),
        name: mode === "signup" ? form.get("name") : undefined,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Invalid code");
      return;
    }
    router.push(searchParams.get("next") || "/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-lg">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted-fg)] hover:text-[var(--page-fg)]"
      >
        ← Back to home
      </Link>

      <div className="glass-nav rounded-2xl px-10 py-12">
        <div className="mb-8 text-center">
          <p className="text-base font-semibold tracking-wide text-[var(--page-fg)]">PP</p>
          <h1 className="mt-6 text-2xl font-semibold text-[var(--page-fg)]">{title}</h1>
          <p className="mt-2 text-sm text-[var(--muted-fg)]">{subtitle}</p>
        </div>

        {view === "options" && (
          <>
            <OAuthButtons
              intent={mode}
              methods={methods}
              onEmail={() => setView("email")}
              onPhone={() => setView("phone")}
              onError={setError}
            />
            {displayError && (
              <p className="mt-4 rounded-lg border border-dashed border-red-400/40 bg-red-500/10 px-3 py-2 text-center text-sm text-red-300">
                {displayError}
              </p>
            )}
            <p className="mt-8 text-center text-sm text-[var(--muted-fg)]">
              {mode === "login" ? (
                <>
                  New here?{" "}
                  <Link href="/signup" className="font-medium text-violet-600 hover:underline dark:text-violet-400">
                    Get started
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="font-medium text-violet-600 hover:underline dark:text-violet-400">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </>
        )}

        {view === "email" && (
          <form onSubmit={handleEmail} className="space-y-4">
            <button
              type="button"
              onClick={() => setView("options")}
              className="text-sm text-[var(--muted-fg)] hover:text-[var(--page-fg)]"
            >
              ← All sign-in options
            </button>
            {mode === "signup" && (
              <Field label="Full name" id="name" name="name" required />
            )}
            <Field label="Email" id="email" name="email" type="email" required autoComplete="email" />
            <Field
              label={mode === "login" ? "Password" : "Password (min 8 characters)"}
              id="password"
              name="password"
              type="password"
              required
              minLength={mode === "signup" ? 8 : undefined}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {displayError && <ErrorMsg>{displayError}</ErrorMsg>}
            <SubmitBtn loading={loading}>
              {mode === "login" ? "Sign in with email" : "Create account"}
            </SubmitBtn>
          </form>
        )}

        {view === "phone" && (
          <form onSubmit={sendOtp} className="space-y-4">
            <button
              type="button"
              onClick={() => setView("options")}
              className="text-sm text-[var(--muted-fg)] hover:text-[var(--page-fg)]"
            >
              ← All sign-in options
            </button>
            <p className="text-sm text-[var(--muted-fg)]">
              Passwordless sign-in. We&apos;ll send a 6-digit code
              {methods.phoneDelivery === "sms" ? " via SMS" : " (shown on screen in dev mode)"}.
            </p>
            <Field
              label="Phone number"
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder="+1 555 000 0000"
            />
            {displayError && <ErrorMsg>{displayError}</ErrorMsg>}
            <SubmitBtn loading={loading}>Send verification code</SubmitBtn>
          </form>
        )}

        {view === "otp" && (
          <form onSubmit={verifyOtp} className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setView("phone");
                setOtpSent(false);
                setDevCode(null);
              }}
              className="text-sm text-[var(--muted-fg)] hover:text-[var(--page-fg)]"
            >
              ← Change number
            </button>
            <p className="text-sm text-[var(--muted-fg)]">
              Enter the 6-digit code sent to <span className="text-[var(--page-fg)]">{phone}</span>
            </p>
            {devCode && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Dev mode — your code is <strong className="font-mono">{devCode}</strong>
              </p>
            )}
            {mode === "signup" && (
              <Field label="Your name" id="otp-name" name="name" required />
            )}
            <Field
              label="Verification code"
              id="code"
              name="code"
              required
              maxLength={6}
              placeholder="000000"
              className="font-mono tracking-widest"
            />
            {displayError && <ErrorMsg>{displayError}</ErrorMsg>}
            <SubmitBtn loading={loading}>
              {mode === "login" ? "Verify & sign in" : "Verify & create account"}
            </SubmitBtn>
            {!otpSent && (
              <button
                type="button"
                className="w-full text-sm text-violet-400 hover:underline"
                onClick={() => setView("phone")}
              >
                Resend code
              </button>
            )}
          </form>
        )}

      </div>
    </div>
  );
}

function Field({
  label,
  id,
  name,
  type = "text",
  required,
  placeholder,
  autoComplete,
  minLength,
  maxLength,
  className = "",
}: {
  label: string;
  id: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  className?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[var(--nav-fg)]">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        className={`w-full rounded-xl border border-[var(--glass-border)] bg-[var(--card-surface)] px-4 py-3 text-sm text-[var(--page-fg)] outline-none transition placeholder:text-[var(--muted-fg)] focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 ${className}`}
      />
    </div>
  );
}

function SubmitBtn({
  children,
  loading,
}: {
  children: React.ReactNode;
  loading: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="btn-primary w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-50"
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

function ErrorMsg({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
      {children}
    </p>
  );
}
