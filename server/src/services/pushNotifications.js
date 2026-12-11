
const webpush = require('web-push')

function configurePushNotifications(env) {
  if (!env.vapidPublicKey || !env.vapidPrivateKey || !env.vapidSubject) {
    throw new Error('Missing VAPID configuration')
  }

  webpush.setVapidDetails(
    env.vapidSubject,
    env.vapidPublicKey,
    env.vapidPrivateKey
  )

  return webpush
}

module.exports = { configurePushNotifications }
