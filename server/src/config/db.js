const { Pool } = require('pg')

function createPool(connectionString) {
  const requiresSsl = /[?&]sslmode=(require|verify-ca|verify-full)/i.test(connectionString)
  // pg parses sslmode from the URL after the explicit configuration and can
  // overwrite rejectUnauthorized. Remove it once we have translated it.
  const databaseUrl = new URL(connectionString)
  databaseUrl.searchParams.delete('sslmode')
  return new Pool({
    connectionString: databaseUrl.toString(),
    // Aiven supplies TLS. For production, prefer DATABASE_SSL_CA with verification enabled.
    ssl: requiresSsl || process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
      : false,
    max: 10,
    idleTimeoutMillis: 30000,
  })
}

module.exports = { createPool }
