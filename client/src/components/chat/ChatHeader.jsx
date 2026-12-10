
import { Phone, Video, Search, MoreVertical, ArrowLeft } from 'lucide-react'
import Avatar from '../common/Avatar'
import IconButton from '../common/IconButton'

function ChatHeader({ chat, onBack }) {
  if (!chat) return null

  return (
    <header className="chat-header">

      <button className="mobile-back" onClick={onBack}>
        <ArrowLeft size={20} />
      </button>

      <Avatar
        name={chat.name}
        online={chat.online}
        size={43}
      />

      <div className="chat-header-info">
        <strong>{chat.name}</strong>
        <span>
          {chat.online ? 'Online' : 'Last seen recently'}
        </span>
      </div>

      <div className="chat-header-actions">
        <IconButton icon={Phone} title="Voice call" />
        <IconButton icon={Video} title="Video call" />
        <IconButton icon={Search} title="Search messages" />
        <IconButton icon={MoreVertical} title="More options" />
      </div>

    </header>
  )
}

export default ChatHeader
