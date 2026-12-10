let io

function setIo(instance) { io = instance }
function emitToConversation(conversationId, event, payload) { io?.to(`conversation:${conversationId}`).emit(event, payload) }

module.exports = { setIo, emitToConversation }
