import { AuthShell } from "@/components/auth/auth-shell";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--page-bg)] px-4 py-12 transition-colors duration-300">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-32 top-0 h-80 w-80 rounded-full blur-[100px]"
          style={{ backgroundColor: "var(--blob-violet)" }}
        />
        <div
          className="absolute -right-32 bottom-0 h-80 w-80 rounded-full blur-[100px]"
          style={{ backgroundColor: "var(--blob-indigo)" }}
        />
      </div>
      <div className="relative z-10 flex w-full justify-center">
        <AuthShell>{children}</AuthShell>
      </div>
    </div>
  );
}
