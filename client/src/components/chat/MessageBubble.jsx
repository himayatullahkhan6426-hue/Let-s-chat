
import { Check, CheckCheck, Clock } from 'lucide-react'

function MessageBubble({ message }) {
  const isSent = message.sender === 'me'
  const isPending = message.syncStatus === 'pending'

  return (
    <div className={`message-row ${isSent ? 'sent' : 'received'}`}>
      <div className="message-bubble">

        <p>{message.text}</p>

        <div className="message-meta">
          <span>{message.time}</span>

          {isSent && (
            isPending ? (
              <Clock
                size={14}
                className="pending-check"
                title="Waiting to send"
              />
            ) : message.read ? (
              <CheckCheck size={15} className="read-check" />
            ) : (
              <Check size={15} />
            )
          )}
        </div>

      </div>
    </div>
  )
}

export default MessageBubble
