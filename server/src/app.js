const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const authRoutes = require('./routes/authRoutes')
const createAuthController = require('./controllers/authController')
const { authenticate } = require('./middleware/auth')
const { notFound, errorHandler } = require('./middleware/errorHandler')
const conversationRoutes = require('./routes/conversationRoutes')
const createConversationController = require('./controllers/conversationController')

function createApp({ pool, env }) {
  const app = express()
  const allowedOrigins = env.clientOrigin.split(',').map((origin) => origin.trim())
  if (env.nodeEnv === 'development') allowedOrigins.push('http://localhost:5173')
  app.set('trust proxy', 1)
  app.use(helmet())
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(new Error('Origin is not allowed by CORS.'))
    },
    credentials: true,
  }))
  app.use(express.json({ limit: '1mb' }))
  app.get('/api/health', async (req, res) => {
    await pool.query('SELECT 1')
    res.json({ status: 'ok' })
  })
  const auth = authenticate(env)
  app.use('/api/auth', authRoutes(createAuthController({ pool, env }), auth))
  app.use('/api/conversations', conversationRoutes(createConversationController({ pool }), auth))
  app.use(notFound)
  app.use(errorHandler)
  return app
}

module.exports = { createApp }
