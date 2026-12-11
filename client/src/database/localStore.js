
import db from './db'

export async function saveConversations(userId, conversations) {
  if (!userId) return

  await db.transaction('rw', db.conversations, async () => {
    await db.conversations
      .where('userId')
      .equals(userId)
      .delete()

    if (conversations?.length) {
      await db.conversations.bulkPut(
        conversations.map(conversation => ({
          ...conversation,
          userId
        }))
      )
    }
  })
}

export async function getConversations(userId) {
  if (!userId) return []

  const conversations = await db.conversations
    .where('userId')
    .equals(userId)
    .toArray()

  return conversations.sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  )
}

export async function saveMessages(userId, conversationId, messages) {
  if (!userId || !conversationId || !messages?.length) return

  await db.transaction('rw', db.messages, async () => {
    for (const message of messages) {
      if (message.clientMessageId) {
        const localMessage = await db.messages
          .where('clientMessageId')
          .equals(message.clientMessageId)
          .filter(item => item.userId === userId)
          .first()

        if (localMessage && localMessage.id !== message.id) {
          await db.messages.delete(localMessage.id)
        }
      }

      await db.messages.put({
        ...message,
        userId,
        conversationId,
        syncStatus: 'sent'
      })
    }
  })
}

export async function getMessages(userId, conversationId) {
  if (!userId || !conversationId) return []

  const messages = await db.messages
    .where('[userId+conversationId]')
    .equals([userId, conversationId])
    .toArray()

  return messages.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  )
}

export async function queueMessage(
  userId,
  conversationId,
  content,
  replyToId = null
) {
  if (!userId || !conversationId || !content?.trim()) {
    throw new Error('Invalid message information.')
  }

  const clientMessageId = crypto.randomUUID()
  const createdAt = new Date().toISOString()

  const message = {
    id: `local:${clientMessageId}`,
    clientMessageId,
    userId,
    conversationId,
    content: content.trim(),
    messageType: 'text',
    replyToId,
    createdAt,
    syncStatus: 'pending',
    sender: { id: userId }
  }

  await db.transaction('rw', db.messages, db.syncQueue, async () => {
    await db.messages.add(message)

    await db.syncQueue.add({
      userId,
      type: 'message',
      status: 'pending',
      createdAt,
      payload: {
        conversationId,
        content: content.trim(),
        replyToId,
        clientMessageId
      }
    })
  })

  return message
}

export async function getPendingQueue(userId) {
  if (!userId) return []

  const items = await db.syncQueue
    .where('[userId+status]')
    .equals([userId, 'pending'])
    .toArray()

  return items.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  )
}

export async function acknowledgeQueuedMessage(
  userId,
  queueId,
  serverMessage
) {
  await db.transaction(
    'rw',
    db.messages,
    db.syncQueue,
    async () => {
      const localMessage = await db.messages
        .where('clientMessageId')
        .equals(serverMessage.clientMessageId)
        .filter(item => item.userId === userId)
        .first()

      if (localMessage) {
        await db.messages.delete(localMessage.id)
      }

      await db.messages.put({
        ...serverMessage,
        userId,
        conversationId: serverMessage.conversationId,
        syncStatus: 'sent'
      })

      await db.syncQueue.delete(queueId)
    }
  )
}

export async function saveUser(user) {
  if (!user?.id) return

  await db.users.put({
    ...user,
    id: user.id
  })
}

export async function getUser(userId) {
  if (!userId) return null

  return (await db.users.get(userId)) || null
}

export async function saveActiveUser(userId) {
  if (!userId) return

  await db.metadata.put({
    key: 'activeUserId',
    value: userId
  })
}

export async function getActiveUser() {
  const record = await db.metadata.get('activeUserId')

  if (!record?.value) return null

  return getUser(record.value)
}

export async function clearActiveUser() {
  await db.metadata.delete('activeUserId')
}
