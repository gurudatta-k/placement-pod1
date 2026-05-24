"use client";

import Link from "next/link";
import { LandingNav } from "./landing-nav";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function LandingHeader() {
  return (
    <header className="glass-header sticky top-0 z-50 isolate overflow-visible">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white shadow-md shadow-violet-600/30">
            PP
          </span>
          <span className="hidden text-lg font-semibold tracking-tight text-[var(--page-fg)] sm:inline">
            Placement Pod
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center overflow-visible lg:flex">
          <LandingNav />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--nav-fg)] transition hover:bg-violet-500/10 hover:text-[var(--nav-fg-hover)] sm:px-4"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="btn-primary relative shrink-0 rounded-xl px-3 py-2.5 text-sm font-semibold text-white sm:px-5"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
