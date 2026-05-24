import { prisma } from "./prisma";
import { createSession } from "./auth";

export function sessionEmail(user: { email: string | null; phone: string | null; id: string }) {
  return user.email ?? user.phone ?? `${user.id}@placementpod.local`;
}

export async function signInUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");
  await createSession({
    id: user.id,
    email: sessionEmail(user),
    name: user.name,
  });
  return user;
}

function oauthAccounts() {
  const delegate = prisma.oAuthAccount;
  if (!delegate?.findUnique) {
    throw new Error(
      "Database client is out of date. Stop the dev server and run: npx prisma generate && npm run dev"
    );
  }
  return delegate;
}

export async function findOrCreateOAuthUser(params: {
  provider: string;
  providerUserId: string;
  email: string | null;
  name: string;
  image?: string | null;
}) {
  const linked = await oauthAccounts().findUnique({
    where: {
      provider_providerUserId: {
        provider: params.provider,
        providerUserId: params.providerUserId,
      },
    },
    include: { user: true },
  });
  if (linked) return linked.user;

  if (params.email) {
    const byEmail = await prisma.user.findUnique({ where: { email: params.email } });
    if (byEmail) {
      await oauthAccounts().create({
        data: {
          userId: byEmail.id,
          provider: params.provider,
          providerUserId: params.providerUserId,
        },
      });
      return byEmail;
    }
  }

  return prisma.user.create({
    data: {
      email: params.email,
      name: params.name,
      image: params.image,
      authProvider: params.provider,
      accounts: {
        create: {
          provider: params.provider,
          providerUserId: params.providerUserId,
        },
      },
    },
  });
}

export async function findOrCreatePhoneUser(phone: string, name?: string) {
  const normalized = normalizePhone(phone);
  let user = await prisma.user.findUnique({ where: { phone: normalized } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        phone: normalized,
        name: name?.trim() || "Pod Member",
        authProvider: "phone",
      },
    });
  }
  return user;
}

export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) throw new Error("Invalid phone number");
  return `+${digits}`;
}
