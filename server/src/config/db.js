
const { Pool } = require('pg')
const fs = require('fs')

function createPool(connectionString) {
  const databaseUrl = new URL(connectionString)

  databaseUrl.searchParams.delete('sslmode')
  databaseUrl.searchParams.delete('sslrootcert')

  const isProduction = process.env.NODE_ENV === 'production'

  return new Pool({
    connectionString: databaseUrl.toString(),

    ssl: isProduction
      ? {
          ca: fs.readFileSync('/etc/secrets/ca.pem', 'utf8'),
          rejectUnauthorized: true,
        }
      : false,

    max: 10,
    idleTimeoutMillis: 30000,
  })
}

module.exports = { createPool }
