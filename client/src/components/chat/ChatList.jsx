
import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import api from '../../services/api'
import ChatItem from './ChatItem'

function ChatList({ selectedChat, onSelectChat, refreshKey = 0 }) {
  const [conversations, setConversations] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadConversations = async () => {
      try {
        const { data } = await api.get('/conversations')

        if (active) {
          setConversations(data.conversations || [])
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load conversations.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadConversations()

    return () => {
      active = false
    }
  }, [refreshKey])

  const filteredChats = useMemo(() => {
    return conversations
      .map(conversation => {
        const otherMember = conversation.members?.find(
          member => member.id !== conversation.currentUserId
        )

        const sender = conversation.lastMessage?.sender

        return {
          ...conversation,
          name: conversation.title || otherMember?.displayName || otherMember?.username || 'Unknown user',
          avatar: conversation.avatarUrl || otherMember?.avatarUrl,
          online: otherMember?.isOnline || false,
          lastMessage: conversation.lastMessage?.content || 'No messages yet',
          time: conversation.lastMessage?.createdAt
            ? new Date(conversation.lastMessage.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })
            : '',
          unread: conversation.unreadCount || 0,
          sent: Boolean(sender && sender.id === conversation.currentUserId),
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

  if (loading) {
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
        {error ? (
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
