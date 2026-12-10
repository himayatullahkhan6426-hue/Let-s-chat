
import { useMemo, useState } from 'react'
import ChatItem from './ChatItem'

const sampleChats = [
  {
    id: 1,
    name: 'Ali Khan',
    lastMessage: 'See you tomorrow!',
    time: '10:45 AM',
    unread: 2,
    online: true,
    sent: false,
    pinned: true
  },
  {
    id: 2,
    name: 'Software Developers',
    lastMessage: 'Ahmed: Project is ready.',
    time: '09:30 AM',
    unread: 5,
    online: false,
    sent: false,
    pinned: true
  },
  {
    id: 3,
    name: 'Ahmad Ullah',
    lastMessage: 'Thanks for your help.',
    time: 'Yesterday',
    unread: 0,
    online: true,
    sent: true,
    pinned: false
  },
  {
    id: 4,
    name: 'Usman Khan',
    lastMessage: 'Send me the documents.',
    time: 'Yesterday',
    unread: 0,
    online: false,
    sent: false,
    pinned: false
  },
  {
    id: 5,
    name: 'Family Group',
    lastMessage: 'Mom: Take care everyone.',
    time: 'Monday',
    unread: 0,
    online: false,
    sent: false,
    pinned: false
  }
]

function ChatList({ selectedChat, onSelectChat }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredChats = useMemo(() => {
    return sampleChats.filter(chat => {
      const matchesSearch = chat.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' ||
        (filter === 'unread' && chat.unread > 0) ||
        (filter === 'groups' && chat.name.includes('Group'))

      return matchesSearch && matchesFilter
    })
  }, [search, filter])

  return (
    <div className="chat-list-container">
      <div className="search-box">
        <span>⌕</span>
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
        {filteredChats.length > 0 ? (
          filteredChats.map(chat => (
            <ChatItem
              key={chat.id}
              chat={chat}
              active={selectedChat?.id === chat.id}
              onClick={() => onSelectChat(chat)}
            />
          ))
        ) : (
          <p className="empty-chats">No conversations found.</p>
        )}
      </div>
    </div>
  )
}

export default ChatList
