
import { useState } from 'react'
import { MessageCircle } from 'lucide-react'

import ChatHeader from '../chat/ChatHeader'
import MessageList from '../chat/MessageList'
import MessageInput from '../chat/MessageInput'

const initialMessages = [
  {
    id: 1,
    sender: 'them',
    text: 'Hey! How are you doing?',
    time: '10:30 AM'
  },
  {
    id: 2,
    sender: 'me',
    text: "I'm doing great! How about you?",
    time: '10:32 AM',
    read: true
  },
  {
    id: 3,
    sender: 'them',
    text: "I'm good too. What are you working on?",
    time: '10:35 AM'
  },
  {
    id: 4,
    sender: 'me',
    text: "I'm building an amazing messaging application called Let's Chat!",
    time: '10:38 AM',
    read: true
  },
  {
    id: 5,
    sender: 'them',
    text: "That's awesome! Can't wait to see it.",
    time: '10:40 AM'
  }
]

function ChatArea({ selectedChat, onBack }) {
  const [messages, setMessages] = useState(initialMessages)

  const handleSendMessage = (text) => {
    const newMessage = {
      id: Date.now(),
      sender: 'me',
      text,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      read: false
    }

    setMessages(previous => [...previous, newMessage])
  }

  return (
    <main className="chat-area">
      {selectedChat ? (
        <>
          <ChatHeader
            chat={selectedChat}
            onBack={onBack}
          />

          <MessageList messages={messages} />

          <MessageInput onSendMessage={handleSendMessage} />
        </>
      ) : (
        <div className="welcome-screen">
          <div className="welcome-icon">
            <MessageCircle size={55} />
          </div>

          <h2>Welcome to Let's Chat</h2>

          <p>
            Select a conversation and start connecting
            with your friends.
          </p>
        </div>
      )}
    </main>
  )
}

export default ChatArea
