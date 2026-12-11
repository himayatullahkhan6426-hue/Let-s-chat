
import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'

import api from '../../services/api'
import { getSocket } from '../../services/socket'
import { useAuth } from '../../context/AuthContext'

import {
  getMessages,
  saveMessages,
  queueMessage
} from '../../database/localStore'

import { syncPendingMessages } from '../../services/sync'

import ChatHeader from '../chat/ChatHeader'
import MessageList from '../chat/MessageList'
import MessageInput from '../chat/MessageInput'

function formatMessage(message, currentUserId) {
  return {
    ...message,
    sender: message.sender?.id === currentUserId ? 'me' : 'them',
    text: message.content || '',
    time: new Date(message.createdAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    }),
    read: false
  }
}

function mergeMessages(previous, incoming) {
  const messages = [...previous]

  incoming.forEach(message => {
    const index = messages.findIndex(
      item =>
        item.id === message.id ||
        (message.clientMessageId &&
          item.clientMessageId === message.clientMessageId)
    )

    if (index >= 0) {
      messages[index] = message
    } else {
      messages.push(message)
    }
  })

  return messages.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  )
}

function ChatArea({ selectedChat, onBack }) {
  const { user } = useAuth()

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const conversationId = selectedChat?.id
  const currentUserId = selectedChat?.currentUserId || user?.id

  useEffect(() => {
    if (!conversationId || !user?.id) {
      setMessages([])
      setError('')
      return
    }

    let active = true
    const socket = getSocket()

    setMessages([])
    setLoading(true)
    setError('')

    const handleNewMessage = async message => {
      if (!active || message.conversationId !== conversationId) return

      try {
        await saveMessages(user.id, conversationId, [message])

        if (!active) return

        const formatted = formatMessage(message, currentUserId)

        setMessages(previous =>
          mergeMessages(previous, [formatted])
        )
      } catch (err) {
        console.error('Unable to save incoming message:', err)
      }
    }

    const syncMessages = async () => {
      if (!navigator.onLine) return

      try {
        const { data } = await api.get(
          `/conversations/${conversationId}/messages`
        )

        const serverMessages = data.messages || []

        await saveMessages(user.id, conversationId, serverMessages)

        if (active) {
          const formatted = serverMessages.map(message =>
            formatMessage(message, currentUserId)
          )

          setMessages(previous =>
            mergeMessages(previous, formatted)
          )

          setError('')
        }
      } catch (err) {
        console.error('Message sync error:', err)

        if (active) {
          setError('Unable to sync messages. Showing saved messages if available.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    const initialize = async () => {
      try {
        const cachedMessages = await getMessages(user.id, conversationId)

        if (active) {
          const formatted = cachedMessages.map(message =>
            formatMessage(message, currentUserId)
          )

          setMessages(formatted)
          setLoading(false)
        }
      } catch (err) {
        console.error('Local messages error:', err)
      }

      if (active) await syncMessages()
    }

    const handleOnline = async () => {
      await syncPendingMessages(user.id)
      await syncMessages()

      if (!active) return

      const updatedMessages = await getMessages(user.id, conversationId)

      if (active) {
        setMessages(
          updatedMessages.map(message =>
            formatMessage(message, currentUserId)
          )
        )
      }
    }

    socket?.on('message:new', handleNewMessage)

    initialize()

    window.addEventListener('online', handleOnline)

    return () => {
      active = false
      socket?.off('message:new', handleNewMessage)
      window.removeEventListener('online', handleOnline)
    }
  }, [conversationId, currentUserId, user?.id])

  const handleSendMessage = async text => {
    if (!conversationId || !user?.id || !text?.trim()) return

    try {
      const localMessage = await queueMessage(
        user.id,
        conversationId,
        text
      )

      const formatted = formatMessage(localMessage, currentUserId)

      setMessages(previous =>
        mergeMessages(previous, [formatted])
      )

      setError('')

      if (navigator.onLine) {
        await syncPendingMessages(user.id)

        const updatedMessages = await getMessages(
          user.id,
          conversationId
        )

        setMessages(
          updatedMessages.map(message =>
            formatMessage(message, currentUserId)
          )
        )
      }
    } catch (err) {
      console.error('Message save error:', err)
      setError('Message could not be saved on this device.')
    }
  }

  return (
    <main className="chat-area">
      {selectedChat ? (
        <>
          <ChatHeader chat={selectedChat} onBack={onBack} />

          {loading && messages.length === 0 ? (
            <div className="welcome-screen">
              <p>Loading messages...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="sidebar-empty">{error}</div>
              )}

              <MessageList messages={messages} />
            </>
          )}

          <MessageInput onSendMessage={handleSendMessage} />
        </>
      ) : (
        <div className="welcome-screen">
          <MessageCircle size={64} />
          <h2>Let's Chat</h2>
          <p>Select a conversation to start messaging.</p>
        </div>
      )}
    </main>
  )
}

export default ChatArea
