require('dotenv').config()
const { createPool } = require('../config/db')

async function checkDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing. Create server/.env from .env.example first.')
  }
  const env = {
    databaseUrl: process.env.DATABASE_URL,
    nodeEnv: process.env.NODE_ENV || 'development',
    databaseSslCa: process.env.DATABASE_SSL_CA,
    databaseSslCaPath: process.env.DATABASE_SSL_CA_PATH,
  }
  const pool = createPool(env)
  try {
    const { rows } = await pool.query('SELECT current_database() AS database, current_user AS db_user')
    const expectedDatabase = process.env.DATABASE_NAME
    if (expectedDatabase && rows[0].database !== expectedDatabase) throw new Error(`Connected to \"${rows[0].database}\", not \"${expectedDatabase}\".`)
    console.log(`Database connection verified: ${rows[0].database} as ${rows[0].db_user}`)
  } finally {
    await pool.end()
  }
}

checkDatabase().catch((error) => {
  console.error(`Database connection failed: ${error.message}`)
  process.exitCode = 1
})
