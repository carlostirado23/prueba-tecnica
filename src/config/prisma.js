import "dotenv/config";
import { PrismaClient } from "@prisma/client";

// Instancia única. En entornos serverless se reutiliza entre invocaciones "calientes".
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.__prisma = prisma;
