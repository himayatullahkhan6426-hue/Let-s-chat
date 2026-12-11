
import { CheckCheck, Pin } from 'lucide-react'
import Avatar from '../common/Avatar'

function ChatItem({ chat, active, onClick }) {
  return (
    <button
      className={`chat-item ${active ? 'selected' : ''}`}
      onClick={onClick}
    >
      <Avatar
        name={chat.name}
        src={chat.avatar}
        online={chat.online}
        size={49}
      />

      <div className="chat-item-content">
        <div className="chat-item-top">
          <span className="chat-name">{chat.name}</span>
          <span className="chat-time">{chat.time}</span>
        </div>

        <div className="chat-item-bottom">
          <div className="chat-last-message">
            {chat.sent && <CheckCheck size={15} />}
            <span>{chat.lastMessage}</span>
          </div>

          <div className="chat-item-meta">
            {chat.pinned && <Pin size={14} />}
            {chat.unread > 0 && (
              <span className="unread-count">{chat.unread}</span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

export default ChatItem
