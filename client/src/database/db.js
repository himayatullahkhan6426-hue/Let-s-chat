
import Dexie from 'dexie'

const db = new Dexie("Let'sChatOfflineDB")

db.version(1).stores({
  users: 'id',

  conversations: 'id, userId, updatedAt',

  messages: `
    id,
    conversationId,
    userId,
    createdAt,
    clientMessageId,
    syncStatus,
    [userId+conversationId],
    [userId+createdAt]
  `,

  syncQueue: `
    ++id,
    userId,
    type,
    status,
    createdAt,
    [userId+status]
  `,

  metadata: 'key'
})

export default db
