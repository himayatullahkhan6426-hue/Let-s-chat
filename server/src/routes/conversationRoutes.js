const express = require('express')
const asyncHandler = require('../utils/asyncHandler')

function conversationRoutes(controller, authenticate) {
  const router = express.Router()
  router.use(authenticate)
  router.get('/', asyncHandler(controller.list))
  router.post('/direct', asyncHandler(controller.createDirect))
  router.get('/:conversationId/messages', asyncHandler(controller.messages))
  router.post('/:conversationId/messages', asyncHandler(controller.sendMessage))
  return router
}

module.exports = conversationRoutes
