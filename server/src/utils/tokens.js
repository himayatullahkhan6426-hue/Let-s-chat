const jwt = require('jsonwebtoken')
const crypto = require('crypto')

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

function createAccessToken(user, env) {
  return jwt.sign({ sub: user.id, username: user.username }, env.accessSecret, { expiresIn: env.accessTtl })
}

function createRefreshToken(user, env) {
  return jwt.sign({ sub: user.id, type: 'refresh' }, env.refreshSecret, { expiresIn: `${env.refreshDays}d` })
}

module.exports = { createAccessToken, createRefreshToken, hashToken }
