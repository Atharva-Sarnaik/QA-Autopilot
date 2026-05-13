const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')
require('dotenv').config()

async function main() {
  const connectionString = process.env.DATABASE_URL
  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })

  try {
    const runs = await prisma.run.findMany({
      include: {
        _count: {
          select: { logs: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
    
    if (runs.length === 0) {
      console.log("No runs found in Supabase yet.");
    } else {
      console.log(`Found ${runs.length} runs in Supabase:`);
      runs.forEach(run => {
        console.log(`- Run ID: ${run.id}, Status: ${run.status}, Logs: ${run._count.logs}`);
      });
    }
  } catch (e) {
    console.error("Failed to query Supabase!");
    console.error(e);
  } finally {
    await prisma.$disconnect()
  }
}

main()
