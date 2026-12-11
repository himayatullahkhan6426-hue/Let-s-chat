const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { createAccessToken, createRefreshToken, hashToken } = require('../utils/tokens')

const publicUser = (row) => ({ id: row.id, username: row.username, email: row.email, displayName: row.display_name, phone: row.phone, about: row.about, avatarUrl: row.avatar_url, createdAt: row.created_at })
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validUsername = (value) => /^[a-zA-Z0-9_]{3,30}$/.test(value)
const getRefreshCookie = (req) => (req.headers.cookie || '').split(';').map((item) => item.trim()).find((item) => item.startsWith('refresh_token='))?.slice('refresh_token='.length)

function createAuthController({ pool, env }) {
  async function issueSession(user, req, res) {
    const refreshToken = createRefreshToken(user, env)
    const expiresAt = new Date(Date.now() + env.refreshDays * 86400000)
    await pool.query('INSERT INTO user_sessions (user_id, refresh_token_hash, user_agent, ip_address, expires_at) VALUES ($1, $2, $3, $4, $5)', [user.id, hashToken(refreshToken), req.get('user-agent') || null, req.ip, expiresAt])
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      expires: expiresAt,
      path: '/api/auth',
    })
    return { accessToken: createAccessToken(user, env), user: publicUser(user) }
  }

  return {
    register: async (req, res) => {
      const { displayName, username, email, phone = null, password } = req.body
      if (!displayName?.trim() || !validUsername(username || '') || !validEmail(email || '') || typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ message: 'Provide a name, valid email, 3–30 character username, and password of at least 8 characters.' })
      }
      const passwordHash = await bcrypt.hash(password, 12)
      const { rows } = await pool.query('INSERT INTO users (display_name, username, email, phone, password_hash) VALUES ($1,$2,$3,$4,$5) RETURNING *', [displayName.trim(), username.trim().toLowerCase(), email.trim().toLowerCase(), phone?.trim() || null, passwordHash])
      res.status(201).json(await issueSession(rows[0], req, res))
    },
    login: async (req, res) => {
      const { identity, password } = req.body
      if (!identity || !password) return res.status(400).json({ message: 'Email or username and password are required.' })
      const { rows } = await pool.query('SELECT * FROM users WHERE email = $1 OR username = $1 LIMIT 1', [identity.trim().toLowerCase()])
      const user = rows[0]
      if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: 'Invalid email, username, or password.' })
      res.json(await issueSession(user, req, res))
    },
    refresh: async (req, res) => {
      const token = getRefreshCookie(req)
      if (!token) return res.status(401).json({ message: 'No active session.' })
      try {
        const payload = jwt.verify(token, env.refreshSecret)
        const { rows } = await pool.query('SELECT u.* FROM user_sessions s JOIN users u ON u.id=s.user_id WHERE s.user_id=$1 AND s.refresh_token_hash=$2 AND s.revoked_at IS NULL AND s.expires_at>NOW()', [payload.sub, hashToken(token)])
        if (!rows[0]) throw new Error('Session unavailable')
        res.json({ accessToken: createAccessToken(rows[0], env), user: publicUser(rows[0]) })
      } catch { res.status(401).json({ message: 'Session has expired.' }) }
    },
    logout: async (req, res) => {
      const token = getRefreshCookie(req)
      if (token) await pool.query('UPDATE user_sessions SET revoked_at=NOW() WHERE refresh_token_hash=$1', [hashToken(token)])
      res.clearCookie('refresh_token', { path: '/api/auth' }).status(204).end()
    },
    me: async (req, res) => {
      const { rows } = await pool.query('SELECT * FROM users WHERE id=$1', [req.auth.sub])
      if (!rows[0]) return res.status(404).json({ message: 'User not found.' })
      res.json({ user: publicUser(rows[0]) })
    },
  }
}

module.exports = createAuthController
