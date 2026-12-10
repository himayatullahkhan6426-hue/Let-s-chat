require('dotenv').config()
const { createServer } = require('http')
const { Server } = require('socket.io')
const { loadEnv } = require('./config/env')
const { createPool } = require('./config/db')
const { createApp } = require('./app')
const { setIo } = require('./services/realtime')
const registerSockets = require('./sockets/registerSockets')

async function start() {
  const env = loadEnv()
  const pool = createPool(env.databaseUrl)
  await pool.query('SELECT 1')
  const app = createApp({ pool, env })
  const server = createServer(app)
  const io = new Server(server, { cors: { origin: env.clientOrigin, credentials: true } })
  setIo(io)
  registerSockets(io, { pool, env })
  server.listen(env.port, () => console.log(`Let's Chat API listening on port ${env.port}`))
  const stop = async () => { await pool.end(); server.close(() => process.exit(0)) }
  process.on('SIGTERM', stop)
  process.on('SIGINT', stop)
}

start().catch((error) => { console.error('Unable to start server:', error.message); process.exit(1) })
