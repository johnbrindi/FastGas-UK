import "server-only";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    // Generous limits so multi-step writes survive high-latency links to the database.
    transactionOptions: { timeout: 30_000, maxWait: 20_000 },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
