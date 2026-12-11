
import api from './api'

import {
  getPendingQueue,
  acknowledgeQueuedMessage
} from '../database/localStore'

let syncing = false

export async function syncPendingMessages(userId) {
  if (!userId || !navigator.onLine || syncing) return

  syncing = true

  try {
    const pendingItems = await getPendingQueue(userId)

    for (const item of pendingItems) {
      if (!navigator.onLine) break

      if (item.type !== 'message') continue

      const {
        conversationId,
        content,
        replyToId,
        clientMessageId
      } = item.payload

      try {
        const { data } = await api.post(
          `/conversations/${conversationId}/messages`,
          {
            content,
            replyToId,
            clientMessageId
          }
        )

        await acknowledgeQueuedMessage(
          userId,
          item.id,
          data.message
        )
      } catch (error) {
        console.error(
          'Pending message sync failed:',
          error.response?.data || error.message
        )

        // Stop here; retry when the connection or authentication recovers.
        break
      }
    }
  } finally {
    syncing = false
  }
}
