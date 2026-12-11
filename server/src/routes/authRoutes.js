
const express = require('express')
const rateLimit = require('express-rate-limit')
const asyncHandler = require('../utils/asyncHandler')

function authRoutes(controller, authenticate) {
  const router = express.Router()

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Too many attempts. Please try again later.'
    }
  })

  router.post('/register', limiter, asyncHandler(controller.register))
  router.post('/login', limiter, asyncHandler(controller.login))
  router.post('/refresh', asyncHandler(controller.refresh))
  router.post('/logout', asyncHandler(controller.logout))

  router.get('/me', authenticate, asyncHandler(controller.me))

  // SEARCH USERS
  router.get('/search', authenticate, asyncHandler(controller.searchUsers))

  return router
}

module.exports = authRoutes
