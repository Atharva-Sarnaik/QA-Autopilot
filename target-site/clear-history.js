
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function clearHistory() {
  console.log("Cleaning up mission history...");
  
  // LogEntry will be deleted automatically due to Cascade onDelete
  const deletedRuns = await prisma.run.deleteMany({});
  
  console.log(`Successfully cleared ${deletedRuns.count} missions and associated logs.`);
}

clearHistory()
  .catch(e => console.error("Error clearing history:", e))
  .finally(() => prisma.$disconnect());
