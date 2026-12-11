
const required = [
  'DATABASE_URL',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'VAPID_PUBLIC_KEY',
  'VAPID_PRIVATE_KEY',
  'VAPID_SUBJECT'
]

function loadEnv() {
  const missing = required.filter(key => !process.env[key])

  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    )
  }

  const nodeEnv = process.env.NODE_ENV || 'development'

  const frontendUrl =
    process.env.FRONTEND_URL ||
    process.env.CLIENT_ORIGIN ||
    'http://localhost:5713'

  if (nodeEnv === 'production' && !process.env.FRONTEND_URL) {
    throw new Error('FRONTEND_URL is required in production.')
  }

  return {
    nodeEnv,
    port: Number(process.env.PORT || 5000),
    databaseUrl: process.env.DATABASE_URL,
    allowedOrigins: frontendUrl
      .split(',')
      .map(origin => origin.trim())
      .filter(Boolean),
    databaseSslCa: process.env.DATABASE_SSL_CA,
    databaseSslCaPath: process.env.DATABASE_SSL_CA_PATH,
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshDays: Number(process.env.REFRESH_TOKEN_DAYS || 30),
    vapidPublicKey: process.env.VAPID_PUBLIC_KEY,
    vapidPrivateKey: process.env.VAPID_PRIVATE_KEY,
    vapidSubject: process.env.VAPID_SUBJECT
  }
}

module.exports = { loadEnv }
