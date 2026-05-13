require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const run = await prisma.run.findFirst({
    orderBy: { createdAt: 'desc' },
    include: {
      logs: {
        orderBy: { createdAt: 'desc' },
        take: 20
      }
    }
  });
  
  if (!run) {
    console.log("No runs found.");
    return;
  }

  console.log(`Run ID: ${run.id}`);
  console.log(`Status: ${run.status}`);
  console.log(`Reason: ${run.reason}`);
  console.log(`Logs count: ${run.logs.length}`);
  
  run.logs.forEach(log => {
    console.log(`[${log.type}] ${log.message}`);
  });
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
