const { Client } = require('pg');
require('dotenv').config();

async function test() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
  });

  try {
    console.log("Connecting to Supabase (Port 5432)...");
    await client.connect();
    console.log("Connection successful!");
    const res = await client.query('SELECT NOW()');
    console.log("Server time:", res.rows[0].now);
    await client.end();
  } catch (err) {
    console.error("Connection failed!");
    console.error(err);
  }
}

test();
