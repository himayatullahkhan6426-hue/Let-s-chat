const jwt = require('jsonwebtoken')

function authenticate(env) {
  return (req, res, next) => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Authentication required.' })
    try {
      req.auth = jwt.verify(token, env.accessSecret)
      next()
    } catch {
      res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
    }
  }
}

module.exports = { authenticate }
