import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const phone = process.env.ADMIN_PHONE;
  if (!phone) throw new Error("Set ADMIN_PHONE in .env");
  await db.adminUser.upsert({ where: { phone }, update: {}, create: { phone, name: "Owner" } });
  await db.game.upsert({ where: { slug: "sample-game" }, update: {}, create: { name: "Sample Game", slug: "sample-game", provider: "Provider", affiliateLink: "https://example.com/?ref=you", description: "Replace me." } });
  console.log("Seeded admin", phone);
}
main().finally(() => db.$disconnect());
