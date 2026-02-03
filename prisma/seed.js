import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PrismaNeonHttp } from "@prisma/adapter-neon";

const prisma = new PrismaClient({
  adapter: new PrismaNeonHttp(process.env.DATABASE_URL),
});

async function main() {
  const email = "admin@ehealth.com";

  const existingAdmin = await prisma.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("⚠️ Admin already exists");
    return;
  }

  const passwordHash = await bcrypt.hash("Admin#Ehealth2026!", 10);

  await prisma.user.create({
    data: {
      name: "Super Admin",
      email,
      password: passwordHash,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin seeded successfully");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
