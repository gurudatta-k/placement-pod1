import { Suspense } from "react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { getAuthMethods } from "@/lib/auth-methods";

export default function SignupPage() {
  const methods = getAuthMethods();
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <AuthPanel mode="signup" methods={methods} />
    </Suspense>
  );
}

function AuthSkeleton() {
  return (
    <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-white/10 bg-white/5" />
  );
}
