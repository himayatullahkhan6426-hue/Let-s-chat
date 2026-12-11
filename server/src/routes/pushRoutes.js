
const express = require('express')

function pushRoutes(controller, authenticate) {
  const router = express.Router()

  router.post('/subscribe', authenticate, controller.saveSubscription)
  router.post('/unsubscribe', authenticate, controller.deleteSubscription)

  return router
}

module.exports = pushRoutes

