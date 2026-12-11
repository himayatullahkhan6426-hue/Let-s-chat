
const webpush = require('web-push')

function createPushController({ pool, env }) {
  webpush.setVapidDetails(
    env.vapidSubject,
    env.vapidPublicKey,
    env.vapidPrivateKey
  )

  const saveSubscription = async (req, res, next) => {
    try {
      const subscription = req.body
      const userId = req.user.id

      if (
        !subscription?.endpoint ||
        !subscription?.keys?.p256dh ||
        !subscription?.keys?.auth
      ) {
        return res.status(400).json({
          message: 'Invalid push subscription.'
        })
      }

      await pool.query(
        `INSERT INTO push_subscriptions
          (user_id, endpoint, p256dh, auth, expiration_time)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (endpoint)
         DO UPDATE SET
           user_id = EXCLUDED.user_id,
           p256dh = EXCLUDED.p256dh,
           auth = EXCLUDED.auth,
           expiration_time = EXCLUDED.expiration_time,
           updated_at = NOW()`,
        [
          userId,
          subscription.endpoint,
          subscription.keys.p256dh,
          subscription.keys.auth,
          subscription.expirationTime || null
        ]
      )

      res.status(201).json({
        message: 'Push subscription saved.'
      })
    } catch (error) {
      next(error)
    }
  }

  const deleteSubscription = async (req, res, next) => {
    try {
      const { endpoint } = req.body

      if (!endpoint) {
        return res.status(400).json({
          message: 'Subscription endpoint is required.'
        })
      }

      await pool.query(
        `DELETE FROM push_subscriptions
         WHERE user_id = $1 AND endpoint = $2`,
        [req.user.id, endpoint]
      )

      res.json({
        message: 'Push subscription removed.'
      })
    } catch (error) {
      next(error)
    }
  }

  return {
    saveSubscription,
    deleteSubscription
  }
}

module.exports = createPushController
