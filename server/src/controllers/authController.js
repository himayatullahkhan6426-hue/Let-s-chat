
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { createAccessToken, createRefreshToken, hashToken } = require('../utils/tokens')

const publicUser = (row) => ({
  id: row.id,
  username: row.username,
  email: row.email,
  displayName: row.display_name,
  phone: row.phone,
  about: row.about,
  avatarUrl: row.avatar_url,
  createdAt: row.created_at
})

const normalizePhone = (value) =>
  String(value || '').trim().replace(/[\s()-]/g, '')

const validPhone = (value) =>
  /^\+?\d{10,15}$/.test(value)

const getRefreshCookie = (req) =>
  (req.headers.cookie || '')
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith('refresh_token='))
    ?.slice('refresh_token='.length)

function createAuthController({ pool, env }) {
  async function issueSession(user, req, res) {
    const refreshToken = createRefreshToken(user, env)
    const expiresAt = new Date(Date.now() + env.refreshDays * 86400000)

    await pool.query(
      `INSERT INTO user_sessions
      (user_id, refresh_token_hash, user_agent, ip_address, expires_at)
      VALUES ($1, $2, $3, $4, $5)`,
      [
        user.id,
        hashToken(refreshToken),
        req.get('user-agent') || null,
        req.ip,
        expiresAt
      ]
    )

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      expires: expiresAt,
      path: '/api/auth',
    })

    return {
      accessToken: createAccessToken(user, env),
      user: publicUser(user)
    }
  }

  return {
    // REGISTER
    register: async (req, res) => {
      const phone = normalizePhone(req.body.phone)
      const { password } = req.body

      if (!validPhone(phone)) {
        return res.status(400).json({
          message: 'Please provide a valid phone number.'
        })
      }

      if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({
          message: 'Password must contain at least 8 characters.'
        })
      }

      const passwordHash = await bcrypt.hash(password, 12)

      try {
        const { rows } = await pool.query(
          `INSERT INTO users (phone, password_hash)
           VALUES ($1, $2)
           RETURNING *`,
          [phone, passwordHash]
        )

        res.status(201).json(
          await issueSession(rows[0], req, res)
        )
      } catch (error) {
        if (error.code === '23505') {
          return res.status(409).json({
            message: 'An account with this phone number already exists.'
          })
        }

        throw error
      }
    },

    // LOGIN
    login: async (req, res) => {
      const phone = normalizePhone(req.body.phone)
      const { password } = req.body

      if (!validPhone(phone) || !password) {
        return res.status(400).json({
          message: 'Valid phone number and password are required.'
        })
      }

      const { rows } = await pool.query(
        'SELECT * FROM users WHERE phone = $1 LIMIT 1',
        [phone]
      )

      const user = rows[0]

      if (
        !user ||
        !user.password_hash ||
        !(await bcrypt.compare(password, user.password_hash))
      ) {
        return res.status(401).json({
          message: 'Invalid phone number or password.'
        })
      }

      res.json(await issueSession(user, req, res))
    },

    // REFRESH SESSION
    refresh: async (req, res) => {
      const token = getRefreshCookie(req)

      if (!token) {
        return res.status(401).json({
          message: 'No active session.'
        })
      }

      try {
        const payload = jwt.verify(token, env.refreshSecret)

        const { rows } = await pool.query(
          `SELECT u.*
           FROM user_sessions s
           JOIN users u ON u.id = s.user_id
           WHERE s.user_id = $1
           AND s.refresh_token_hash = $2
           AND s.revoked_at IS NULL
           AND s.expires_at > NOW()`,
          [payload.sub, hashToken(token)]
        )

        if (!rows[0]) {
          throw new Error('Session unavailable')
        }

        res.json({
          accessToken: createAccessToken(rows[0], env),
          user: publicUser(rows[0])
        })
      } catch {
        res.status(401).json({
          message: 'Session has expired.'
        })
      }
    },

    // LOGOUT
    logout: async (req, res) => {
      const token = getRefreshCookie(req)

      if (token) {
        await pool.query(
          'UPDATE user_sessions SET revoked_at = NOW() WHERE refresh_token_hash = $1',
          [hashToken(token)]
        )
      }

      res.clearCookie('refresh_token', {
        path: '/api/auth'
      }).status(204).end()
    },

    // CURRENT USER
    me: async (req, res) => {
      const { rows } = await pool.query(
        'SELECT * FROM users WHERE id = $1',
        [req.auth.sub]
      )

      if (!rows[0]) {
        return res.status(404).json({
          message: 'User not found.'
        })
      }

      res.json({
        user: publicUser(rows[0])
      })
    },

    // SEARCH USERS
    searchUsers: async (req, res) => {
      const query = String(req.query.q || '').trim()

      if (query.length < 2) {
        return res.json({ users: [] })
      }

      const search = `%${query.replace(/[%_\\]/g, '\\$&')}%`

      const { rows } = await pool.query(
        `SELECT id, username, display_name, phone, about, avatar_url, is_online, last_seen_at
         FROM users
         WHERE id != $1
         AND (
           username ILIKE $2
           OR display_name ILIKE $2
           OR phone LIKE $3
         )
         ORDER BY
           CASE WHEN username ILIKE $2 THEN 0 ELSE 1 END,
           display_name ASC NULLS LAST
         LIMIT 20`,
        [req.auth.sub, search, `${query}%`]
      )

      res.json({
        users: rows.map((user) => ({
          id: user.id,
          username: user.username,
          displayName: user.display_name,
          phone: user.phone,
          about: user.about,
          avatarUrl: user.avatar_url,
          isOnline: user.is_online,
          lastSeenAt: user.last_seen_at
        }))
      })
    },
  }
}

module.exports = createAuthController
