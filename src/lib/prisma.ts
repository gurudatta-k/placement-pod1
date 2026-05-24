import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

/** Bump when Prisma schema changes to invalidate stale dev hot-reload clients */
const PRISMA_SCHEMA_VERSION = "20260518103750";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaVersion?: string;
};

function createPrismaClient() {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  const filePath = url.startsWith("file:")
    ? path.resolve(process.cwd(), url.replace(/^file:/, ""))
    : path.resolve(process.cwd(), "dev.db");
  const adapter = new PrismaBetterSqlite3({ url: `file:${filePath}` });
  return new PrismaClient({ adapter });
}

function getPrismaClient(): PrismaClient {
  const stale =
    globalForPrisma.prisma &&
    (globalForPrisma.prismaSchemaVersion !== PRISMA_SCHEMA_VERSION ||
      !("oAuthAccount" in globalForPrisma.prisma));

  if (globalForPrisma.prisma && !stale) {
    return globalForPrisma.prisma;
  }

  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  globalForPrisma.prismaSchemaVersion = PRISMA_SCHEMA_VERSION;
  return client;
}

export const prisma = getPrismaClient();
