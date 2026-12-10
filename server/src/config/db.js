const { Pool } = require('pg')

function createPool(connectionString) {
  return new Pool({
    connectionString,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 10,
    idleTimeoutMillis: 30000,
  })
}

module.exports = { createPool }
