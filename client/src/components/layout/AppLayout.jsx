
import { useState } from 'react'

import Sidebar from './Sidebar'
import ChatArea from './ChatArea'

function AppLayout() {
  const [selectedChat, setSelectedChat] = useState(null)

  const handleBack = () => {
    setSelectedChat(null)
  }

  return (
    <div className={`app-layout ${selectedChat ? 'chat-open' : ''}`}>

      <Sidebar
        selectedChat={selectedChat}
        onSelectChat={setSelectedChat}
      />

      <ChatArea
        selectedChat={selectedChat}
        onBack={handleBack}
      />

    </div>
  )
}

export default AppLayout
