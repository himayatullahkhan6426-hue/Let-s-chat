
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')

const authRoutes = require('./routes/authRoutes')
const createAuthController = require('./controllers/authController')
const { authenticate } = require('./middleware/auth')

const conversationRoutes = require('./routes/conversationRoutes')
const createConversationController = require('./controllers/conversationController')

const pushRoutes = require('./routes/pushRoutes')
const createPushController = require('./controllers/pushController')

const { notFound, errorHandler } = require('./middleware/errorHandler')
const { createCorsOptions } = require('./config/cors')

function createApp({ pool, env }) {
  const app = express()

  app.set('trust proxy', 1)

  app.use(helmet())
  app.use(cors(createCorsOptions(env)))
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', async (req, res) => {
    await pool.query('SELECT 1')
    res.json({ status: 'ok' })
  })

  const auth = authenticate(env)

  app.use(
    '/api/auth',
    authRoutes(createAuthController({ pool, env }), auth)
  )

  app.use(
    '/api/conversations',
    conversationRoutes(createConversationController({ pool }), auth)
  )

  app.use(
    '/api/push',
    pushRoutes(createPushController({ pool, env }), auth)
  )

  app.use(notFound)
  app.use(errorHandler)

  return app
}

module.exports = { createApp }
