export type OAuthProvider = "google" | "github" | "linkedin";
export type OAuthMode = "live" | "dev" | "off";

export type AuthMethods = {
  email: boolean;
  phone: boolean;
  phoneDelivery: "sms" | "dev";
  oauth: Record<OAuthProvider, OAuthMode>;
};
