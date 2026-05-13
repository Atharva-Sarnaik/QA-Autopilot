
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const runs = await prisma.run.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  
  console.log('--- LATEST RUNS ---');
  runs.forEach(r => {
    console.log(`ID: ${r.id} | Status: ${r.status} | URL: ${r.targetUrl} | Created: ${r.createdAt}`);
  });
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
