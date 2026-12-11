
import {
  MessageCircle,
  Users,
  Settings,
  LogOut,
  Plus
} from 'lucide-react'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Avatar from '../common/Avatar'
import IconButton from '../common/IconButton'
import ChatList from '../chat/ChatList'
import NewChatModal from '../chat/NewChatModal'
import api from '../../services/api'

function Sidebar({ selectedChat, onSelectChat, onConversationCreated }) {
  const [activeTab, setActiveTab] = useState('chats')
  const [showNewChat, setShowNewChat] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSelectUser = async (user) => {
    if (creating) return

    setCreating(true)
    setError('')

    try {
      const { data } = await api.post('/conversations/direct', {
        userId: user.id
      })

      onConversationCreated(data.conversation)
      onSelectChat(data.conversation)

      setShowNewChat(false)
      setActiveTab('chats')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to start conversation.'
      )
    } finally {
      setCreating(false)
    }
  }

  const openProfile = () => navigate('/profile')
  const openSettings = () => navigate('/settings')

  return (
    <aside className="sidebar">

      <header className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">
            <MessageCircle size={23} />
          </div>
          <span>Let's Chat</span>
        </div>

        <IconButton
          icon={Plus}
          title="New conversation"
          onClick={() => {
            setError('')
            setShowNewChat(true)
          }}
        />
      </header>

      <div className="sidebar-profile">

        <div
          className="profile-clickable"
          onClick={openProfile}
          role="button"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openProfile()
            }
          }}
          title="My Profile"
        >
          <Avatar name="Himayat Khan" size={43} online />

          <div className="profile-info">
            <strong>Himayat Khan</strong>
            <span>My account</span>
          </div>
        </div>

        <IconButton
          icon={Settings}
          title="Settings"
          onClick={openSettings}
        />

      </div>

      <nav className="sidebar-tabs">
        <button
          className={activeTab === 'chats' ? 'tab-active' : ''}
          onClick={() => setActiveTab('chats')}
        >
          <MessageCircle size={18} />
          Chats
        </button>

        <button
          className={activeTab === 'groups' ? 'tab-active' : ''}
          onClick={() => setActiveTab('groups')}
        >
          <Users size={18} />
          Groups
        </button>
      </nav>

      {activeTab === 'chats' ? (
        <ChatList
          selectedChat={selectedChat}
          onSelectChat={onSelectChat}
          refreshKey={selectedChat?.id}
        />
      ) : (
        <div className="sidebar-empty">
          <Users size={30} />
          <p>Group conversations</p>
          <span>Groups will appear here.</span>
        </div>
      )}

      <footer
        className="sidebar-footer"
        onClick={() => navigate('/login')}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter') navigate('/login')
        }}
      >
        <LogOut size={18} />
        <span>Logout</span>
      </footer>

      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onSelectUser={handleSelectUser}
        />
      )}

      {error && <div className="new-chat-error">{error}</div>}

      {creating && (
        <div className="new-chat-message">
          Starting conversation...
        </div>
      )}

    </aside>
  )
}

export default Sidebar
