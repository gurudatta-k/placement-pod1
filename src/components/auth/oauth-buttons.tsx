"use client";

import { useState } from "react";
import type { AuthMethods, OAuthProvider } from "@/types/auth";

type Props = {
  intent: "login" | "signup";
  methods: AuthMethods;
  onEmail: () => void;
  onPhone: () => void;
  onError: (message: string) => void;
};

function OAuthIcon({ provider }: { provider: OAuthProvider }) {
  if (provider === "google") {
    return (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="#EA4335"
          d="M12 10.2v3.6h5.1c-.2 1.2-1.5 3.6-5.1 3.6-3.1 0-5.6-2.5-5.6-5.6S8.9 6.2 12 6.2c1.8 0 3 .8 3.7 1.5l2.5-2.4C16.5 3.7 14.4 2.6 12 2.6 6.9 2.6 2.6 6.9 2.6 12s4.3 9.4 9.4 9.4c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z"
        />
      </svg>
    );
  }
  if (provider === "github") {
    return (
      <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.62-3.37-1.36-3.37-1.36-.45-1.18-1.12-1.5-1.12-1.5-.92-.64.07-.63.07-.63 1.02.07 1.55 1.07 1.55 1.07.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.27 2.75 1.03A9.3 9.3 0 0 1 12 6.84c.85.004 1.71.12 2.52.35 1.9-1.3 2.74-1.03 2.74-1.03.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.8 0 .27.18.58.69.48A9.9 9.9 0 0 0 22 12.24C22 6.58 17.52 2 12 2z" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5 shrink-0" fill="#0A66C2" viewBox="0 0 24 24" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.26 2.37 4.26 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45zM22 0H2C.9 0 0 .9 0 2v20c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2V2c0-1.1-.9-2-2-2z" />
    </svg>
  );
}

function redirectToOAuth(url: string) {
  globalThis.location.assign(url);
}

const oauthBtnClass =
  "flex items-center justify-center gap-2 rounded-lg border border-dashed border-white/60 bg-transparent px-4 py-3 text-sm text-white transition hover:border-white hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40";

export function OAuthButtons({ intent, methods, onEmail, onPhone, onError }: Props) {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);

  async function startOAuth(provider: OAuthProvider) {
    setLoadingProvider(provider);
    onError("");
    try {
      const res = await fetch("/api/auth/oauth/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, intent }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error ?? "Could not start sign-in");
        return;
      }
      redirectToOAuth(data.url);
    } catch {
      onError("Network error. Try again.");
    } finally {
      setLoadingProvider(null);
    }
  }

  function renderOAuthButton(provider: OAuthProvider, label: string, className = "") {
    const mode = methods.oauth[provider];
    const loading = loadingProvider === provider;
    const disabled = loadingProvider !== null;

    if (mode === "off") {
      return (
        <div
          key={provider}
          className={`${oauthBtnClass} cursor-not-allowed opacity-40 ${className}`}
          aria-disabled="true"
        >
          <span className="h-5 w-5 shrink-0 rounded border border-dashed border-white/40" />
          <span className="text-slate-500">{label}</span>
        </div>
      );
    }

    return (
      <button
        key={provider}
        type="button"
        disabled={disabled}
        onClick={() => startOAuth(provider)}
        className={`${oauthBtnClass} ${className}`}
      >
        <OAuthIcon provider={provider} />
        <span>{loading ? "Redirecting…" : label}</span>
        {mode === "dev" && <span className="sr-only"> (dev mode)</span>}
      </button>
    );
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-3">
        {renderOAuthButton("linkedin", "LinkedIn")}
        {renderOAuthButton("github", "GitHub")}
      </div>

      <div className="mt-3 w-full">
        {renderOAuthButton("google", "Continue with Google", "w-full")}
      </div>

      <p className="my-6 text-center text-sm tracking-wide text-slate-400">- or -</p>

      <div className="flex flex-col items-center gap-3">
        {methods.email && (
          <button
            type="button"
            onClick={onEmail}
            className="text-sm text-white transition hover:text-slate-200 hover:underline"
          >
            Continue with Email
          </button>
        )}
        {methods.phone && (
          <button
            type="button"
            onClick={onPhone}
            className="text-sm text-white transition hover:text-slate-200 hover:underline"
          >
            Continue with Phone (OTP)
          </button>
        )}
      </div>
    </div>
  );
}
