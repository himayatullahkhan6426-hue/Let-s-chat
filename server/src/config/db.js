
const { Pool } = require('pg')
const fs = require('fs')

function createPool(env) {
  const databaseUrl = new URL(env.databaseUrl)

  // Remove SSL parameters from URL; configure SSL below.
  databaseUrl.searchParams.delete('sslmode')
  databaseUrl.searchParams.delete('sslrootcert')

  const ca =
    env.databaseSslCa ||
    (env.databaseSslCaPath
      ? fs.readFileSync(env.databaseSslCaPath, 'utf8')
      : null)

  if (env.nodeEnv === 'production' && !ca) {
    throw new Error(
      'DATABASE_SSL_CA_PATH or DATABASE_SSL_CA is required in production.'
    )
  }

  return new Pool({
    connectionString: databaseUrl.toString(),

    // Aiven requires SSL in both development and production.
    ssl: ca
      ? {
          ca,
          rejectUnauthorized: true,
        }
      : {
          rejectUnauthorized: false,
        },

    max: 10,
    idleTimeoutMillis: 30000,
  })
}

module.exports = { createPool }
