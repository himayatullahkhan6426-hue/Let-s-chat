
import { useState } from 'react'

import Sidebar from './Sidebar'
import ChatArea from './ChatArea'

function AppLayout() {
  const [selectedChat, setSelectedChat] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleBack = () => {
    setSelectedChat(null)
  }

  const handleConversationCreated = () => {
    setRefreshKey(previous => previous + 1)
  }

  return (
    <div className={`app-layout ${selectedChat ? 'chat-open' : ''}`}>

      <Sidebar
        selectedChat={selectedChat}
        onSelectChat={setSelectedChat}
        onConversationCreated={handleConversationCreated}
      />

      <ChatArea
        selectedChat={selectedChat}
        onBack={handleBack}
      />

    </div>
  )
}

export default AppLayout
