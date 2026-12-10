
import {
  MessageCircle,
  Users,
  Settings,
  LogOut,
  Plus,
  UserCircle
} from 'lucide-react'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Avatar from '../common/Avatar'
import IconButton from '../common/IconButton'
import ChatList from '../chat/ChatList'

function Sidebar({ selectedChat, onSelectChat }) {
  const [activeTab, setActiveTab] = useState('chats')
  const navigate = useNavigate()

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
        />
      </header>

      <div className="sidebar-profile">
        <Avatar name="Himayat Khan" size={43} online />

        <div className="profile-info">
          <strong>Himayat Khan</strong>
          <span>My account</span>
        </div>

        <IconButton
          icon={Settings}
          title="Settings"
          onClick={() => navigate('/settings')}
        />
      </div>

      <div className="sidebar-account-links">

        <button onClick={() => navigate('/profile')}>
          <UserCircle size={18} />
          <span>My Profile</span>
        </button>

        <button onClick={() => navigate('/settings')}>
          <Settings size={18} />
          <span>Settings</span>
        </button>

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
        onKeyDown={(e) => {
          if (e.key === 'Enter') navigate('/login')
        }}
      >
        <LogOut size={18} />
        <span>Logout</span>
      </footer>

    </aside>
  )
}

export default Sidebar
