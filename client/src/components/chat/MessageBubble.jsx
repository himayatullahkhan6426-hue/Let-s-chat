
import { Check, CheckCheck } from 'lucide-react'

function MessageBubble({ message }) {
  const isSent = message.sender === 'me'

  return (
    <div className={`message-row ${isSent ? 'sent' : 'received'}`}>
      <div className="message-bubble">

        <p>{message.text}</p>

        <div className="message-meta">
          <span>{message.time}</span>

          {isSent && (
            message.read
              ? <CheckCheck size={15} className="read-check" />
              : <Check size={15} />
          )}
        </div>

      </div>
    </div>
  )
}

export default MessageBubble
