import { PrismaClient } from "@prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient({
  adapter: new PrismaNeonHttp(process.env.DATABASE_URL),
  log: ["warn", "error"],
});

export default prisma;
