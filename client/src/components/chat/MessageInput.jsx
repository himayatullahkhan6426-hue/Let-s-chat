
import { useState } from 'react'
import {
  Paperclip,
  Smile,
  Send,
  Mic
} from 'lucide-react'

function MessageInput({ onSendMessage }) {
  const [text, setText] = useState('')

  const handleSend = () => {
    const message = text.trim()

    if (!message) return

    onSendMessage(message)
    setText('')
  }

  const handleKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="message-input-container">

      <button className="input-action" title="Attachments">
        <Paperclip size={21} />
      </button>

      <button className="input-action" title="Emoji">
        <Smile size={21} />
      </button>

      <textarea
        placeholder="Type a message..."
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
      />

      {text.trim() ? (
        <button
          className="send-button"
          onClick={handleSend}
          title="Send message"
        >
          <Send size={19} />
        </button>
      ) : (
        <button className="input-action" title="Voice message">
          <Mic size={21} />
        </button>
      )}

    </div>
  )
}

export default MessageInput
