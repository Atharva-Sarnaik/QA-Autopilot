const { PrismaClient } = require('@prisma/client')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')
const path = require('path')

async function main() {
  const dbPath = path.resolve(__dirname, 'dev.db')
  console.log("Testing Prisma 7 with URL:", `file:${dbPath}`)
  
  const adapter = new PrismaBetterSqlite3({
    url: `file:${dbPath}`
  })
  
  const prisma = new PrismaClient({ adapter })
  
  try {
    const runs = await prisma.run.findMany()
    console.log("Success! Found runs:", runs.length)
  } catch (e) {
    console.error("Connection failed!")
    console.error(e)
  } finally {
    await prisma.$disconnect()
  }
}

main()
