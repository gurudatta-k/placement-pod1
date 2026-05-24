"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full">
      <div className="absolute right-0 top-0 z-20">
        <ThemeToggle />
      </div>
      {children}
    </div>
  );
}
