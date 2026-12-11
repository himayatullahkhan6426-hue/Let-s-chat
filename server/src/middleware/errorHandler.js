function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(error)
  if (error.code === '23505') return res.status(409).json({ message: 'That email, username, or record already exists.' })
  if (error.code === '22P02') return res.status(400).json({ message: 'Invalid request data.' })
  res.status(error.status || 500).json({ message: error.message || 'Something went wrong.' })
}

module.exports = { notFound, errorHandler }
