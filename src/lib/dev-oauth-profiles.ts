import type { OAuthProvider } from "@/types/auth";

export const DEV_OAUTH_PROFILES: Record<
  OAuthProvider,
  { providerUserId: string; email: string; name: string; image: string | null }
> = {
  google: {
    providerUserId: "dev-google-placementpod",
    email: "demo.google@placementpod.dev",
    name: "Demo Google User",
    image: null,
  },
  github: {
    providerUserId: "dev-github-placementpod",
    email: "demo.github@placementpod.dev",
    name: "Demo GitHub User",
    image: null,
  },
  linkedin: {
    providerUserId: "dev-linkedin-placementpod",
    email: "demo.linkedin@placementpod.dev",
    name: "Demo LinkedIn User",
    image: null,
  },
};
