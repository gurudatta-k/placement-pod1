import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return <LandingPage />;
}
