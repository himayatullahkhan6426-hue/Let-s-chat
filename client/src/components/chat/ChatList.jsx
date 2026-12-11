
import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import {
  getConversations,
  saveConversations
} from '../../database/localStore'

import ChatItem from './ChatItem'

function ChatList({ selectedChat, onSelectChat, refreshKey = 0 }) {
  const { user } = useAuth()

  const [conversations, setConversations] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return

    let active = true

    const initialize = async () => {
      try {
        const cached = await getConversations(user.id)

        if (active) {
          setConversations(cached)
          setLoading(false)
        }
      } catch (err) {
        console.error('Local conversations error:', err)
      }

      if (!navigator.onLine) {
        if (active) setLoading(false)
        return
      }

      try {
        const { data } = await api.get('/conversations')
        const latest = data.conversations || []

        await saveConversations(user.id, latest)

        if (active) {
          setConversations(latest)
          setError('')
        }
      } catch (err) {
        console.error('Conversation sync error:', err)

        if (active && conversations.length === 0) {
          setError('Unable to load conversations.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    const handleOnline = async () => {
      try {
        const { data } = await api.get('/conversations')
        const latest = data.conversations || []

        await saveConversations(user.id, latest)

        if (active) {
          setConversations(latest)
          setError('')
        }
      } catch (err) {
        console.error('Conversation sync error:', err)
      }
    }

    initialize()
    window.addEventListener('online', handleOnline)

    return () => {
      active = false
      window.removeEventListener('online', handleOnline)
    }
  }, [user?.id, refreshKey])

  const filteredChats = useMemo(() => {
    return conversations
      .map(conversation => {
        const otherMember = conversation.members?.find(
          member => member.id !== conversation.currentUserId
        )

        const sender = conversation.lastMessage?.sender

        return {
          ...conversation,
          name:
            conversation.title ||
            otherMember?.displayName ||
            otherMember?.username ||
            'Unknown user',
          avatar: conversation.avatarUrl || otherMember?.avatarUrl,
          online: otherMember?.isOnline || false,
          lastMessage:
            conversation.lastMessage?.content || 'No messages yet',
          time: conversation.lastMessage?.createdAt
            ? new Date(
                conversation.lastMessage.createdAt
              ).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })
            : '',
          unread: conversation.unreadCount || 0,
          sent: Boolean(
            sender && sender.id === conversation.currentUserId
          ),
          pinned: false
        }
      })
      .filter(chat => {
        const matchesSearch = chat.name
          .toLowerCase()
          .includes(search.toLowerCase())

        const matchesFilter =
          filter === 'all' ||
          (filter === 'unread' && chat.unread > 0) ||
          (filter === 'groups' && chat.type === 'group')

        return matchesSearch && matchesFilter
      })
  }, [conversations, search, filter])

  if (loading && conversations.length === 0) {
    return <div className="sidebar-empty">Loading conversations...</div>
  }

  return (
    <div className="chat-list-container">
      <div className="search-box">
        <Search size={17} />
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="chat-filters">
        {['all', 'unread', 'groups'].map(item => (
          <button
            key={item}
            className={filter === item ? 'filter-active' : ''}
            onClick={() => setFilter(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      <div className="chat-list">
        {error && conversations.length === 0 ? (
          <p className="empty-chats">{error}</p>
        ) : filteredChats.length > 0 ? (
          filteredChats.map(chat => (
            <ChatItem
              key={chat.id}
              chat={chat}
              active={selectedChat?.id === chat.id}
              onClick={() => onSelectChat(chat)}
            />
          ))
        ) : (
          <p className="empty-chats">No conversations yet.</p>
        )}
      </div>
    </div>
  )
}

export default ChatList
