import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const packageDir = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(packageDir, ".env") });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL manquant : configurez packages/database/.env (voir .env.example)",
  );
}

const adapter = new PrismaPg({ connectionString });
export const prisma = new PrismaClient({ adapter });
