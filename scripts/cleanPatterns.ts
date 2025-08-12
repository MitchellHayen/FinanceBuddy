import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanPatterns() {
  const patterns = await prisma.vendorPattern.findMany();

  for (const pattern of patterns) {
    const cleaned = pattern.pattern.replace(/^\(\?i\)/i, '');

    if (cleaned !== pattern.pattern) {
      await prisma.vendorPattern.update({
        where: { id: pattern.id },
        data: { pattern: cleaned },
      });

      console.log(`✅ Cleaned pattern for ID ${pattern.id}: ${pattern.pattern} → ${cleaned}`);
    }
  }

  console.log('🎉 All patterns cleaned!');
  await prisma.$disconnect();
}

cleanPatterns().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});
