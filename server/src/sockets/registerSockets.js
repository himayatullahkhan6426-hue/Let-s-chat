const jwt = require('jsonwebtoken')

function registerSockets(io, { pool, env }) {
  io.use((socket, next) => {
    try { socket.user = jwt.verify(socket.handshake.auth?.token, env.accessSecret); next() }
    catch { next(new Error('Unauthorized')) }
  })
  io.on('connection', async (socket) => {
    const { rows } = await pool.query('SELECT conversation_id FROM conversation_members WHERE user_id=$1 AND left_at IS NULL', [socket.user.sub])
    rows.forEach(({ conversation_id: id }) => socket.join(`conversation:${id}`))
    socket.on('typing:start', ({ conversationId }) => socket.to(`conversation:${conversationId}`).emit('typing:update', { conversationId, userId: socket.user.sub, isTyping: true }))
    socket.on('typing:stop', ({ conversationId }) => socket.to(`conversation:${conversationId}`).emit('typing:update', { conversationId, userId: socket.user.sub, isTyping: false }))
  })
}

module.exports = registerSockets
