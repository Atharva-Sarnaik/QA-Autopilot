
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDb() {
  console.log("Checking last 5 missions...");
  const runs = await prisma.run.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' }
  });
  console.log(JSON.stringify(runs, null, 2));
}

checkDb().finally(() => prisma.$disconnect());
