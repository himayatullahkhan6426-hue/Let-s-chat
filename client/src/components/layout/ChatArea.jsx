
import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'

import api from '../../services/api'
import { getSocket } from '../../services/socket'

import ChatHeader from '../chat/ChatHeader'
import MessageList from '../chat/MessageList'
import MessageInput from '../chat/MessageInput'

function formatMessage(message, currentUserId) {
  return {
    id: message.id,
    sender:
      message.sender?.id === currentUserId ? 'me' : 'them',
    text: message.content || '',
    time: new Date(message.createdAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    }),
    read: false
  }
}

function ChatArea({ selectedChat, onBack }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const conversationId = selectedChat?.id
  const currentUserId = selectedChat?.currentUserId

  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      setError('')
      return
    }

    let active = true
    const socket = getSocket()

    setMessages([])
    setLoading(true)
    setError('')

    const handleNewMessage = (message) => {
      if (!active || message.conversationId !== conversationId) return

      const formatted = formatMessage(message, currentUserId)

      setMessages(previous => {
        if (previous.some(item => item.id === formatted.id)) {
          return previous
        }

        return [...previous, formatted]
      })
    }

    socket?.on('message:new', handleNewMessage)

    const loadMessages = async () => {
      try {
        const { data } = await api.get(
          `/conversations/${conversationId}/messages`
        )

        if (active) {
          setMessages(
            (data.messages || []).map(message =>
              formatMessage(message, currentUserId)
            )
          )
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load messages.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMessages()

    return () => {
      active = false
      socket?.off('message:new', handleNewMessage)
    }
  }, [conversationId, currentUserId])

  const handleSendMessage = async (text) => {
    if (!conversationId) return

    try {
      const { data } = await api.post(
        `/conversations/${conversationId}/messages`,
        { content: text }
      )

      const formatted = formatMessage(data.message, currentUserId)

      setMessages(previous => {
        if (previous.some(item => item.id === formatted.id)) {
          return previous
        }

        return [...previous, formatted]
      })

      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Message could not be sent.'
      )
    }
  }

  return (
    <main className="chat-area">
      {selectedChat ? (
        <>
          <ChatHeader
            chat={selectedChat}
            onBack={onBack}
          />

          {loading ? (
            <div className="welcome-screen">
              <p>Loading messages...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="sidebar-empty">
                  {error}
                </div>
              )}

              <MessageList messages={messages} />
            </>
          )}

          <MessageInput onSendMessage={handleSendMessage} />
        </>
      ) : (
        <div className="welcome-screen">
          <div className="welcome-icon">
            <MessageCircle size={55} />
          </div>

          <h2>Welcome to Let's Chat</h2>

          <p>
            Select a conversation and start connecting
            with your friends.
          </p>
        </div>
      )}
    </main>
  )
}

export default ChatArea
