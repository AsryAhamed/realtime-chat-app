import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { TypingIndicator } from './TypingIndicator'
import { useChat } from '../../context/ChatContext'

export const ChatWindow = () => {
  const { currentRoom, typingUsers, onlineUsers } = useChat()

  if (!currentRoom) {
    return (
      <div className="flex-1 flex items-center justify-center bg-linear-to-br from-primary/5 to-secondary/5 dark:from-primary/10 dark:to-secondary/10">
        <div className="text-center space-y-4">
          <div className="text-6xl">💬</div>
          <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">
            Welcome to ChatFlow
          </h2>
          <p className="text-muted">Select a room to start chatting</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      <ChatHeader room={currentRoom} onlineCount={onlineUsers.length} />
      <MessageList />
      <TypingIndicator users={typingUsers} />
      <MessageInput />
    </div>
  )
}