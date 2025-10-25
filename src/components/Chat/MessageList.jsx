import { useEffect, useRef } from 'react'
import { useChat } from '../../context/ChatContext'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../Common/Avatar'
import { Check, CheckCheck, Download } from 'lucide-react'

export const MessageList = () => {
  const { messages, markAsSeen } = useChat()
  const { user } = useAuth()
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    
    // Mark last message as seen
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage.user_id !== user?.id) {
        markAsSeen(lastMessage.id)
      }
    }
  }, [messages])

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const today = new Date()
    const isToday = date.toDateString() === today.toDateString()
    
    if (isToday) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + 
           date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const isMessageSeen = (message) => {
    return message.seen_by && message.seen_by.length > 1
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message, index) => {
        const isOwn = message.user_id === user?.id
        const showAvatar = !isOwn && (index === 0 || messages[index - 1].user_id !== message.user_id)
        
        return (
          <div
            key={message.id}
            className={`flex items-end gap-2 animate-fadeIn ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {!isOwn && (
              <div className="shrink-0">
                {showAvatar ? (
                  <Avatar 
                    name={message.profiles?.username || 'User'} 
                    size="sm"
                    imageUrl={message.profiles?.avatar_url}
                  />
                ) : (
                  <div className="w-8" />
                )}
              </div>
            )}
            
            <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}>
              {!isOwn && showAvatar && (
                <span className="text-xs text-muted mb-1 px-2">
                  {message.profiles?.username || 'User'}
                </span>
              )}
              
              <div className={`message-bubble ${
                isOwn 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
              }`}>
                {message.file_url ? (
                  <div className="space-y-2">
                    {message.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <img 
                        src={message.file_url} 
                        alt={message.file_name}
                        className="rounded-lg max-w-full h-auto"
                      />
                    ) : (
                      <a 
                        href={message.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 hover:underline"
                      >
                        <Download className="w-4 h-4" />
                        <span>{message.file_name}</span>
                      </a>
                    )}
                    {message.content && (
                      <p className="text-sm">{message.content}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}
                
                <div className={`flex items-center gap-1 mt-1 text-xs ${
                  isOwn ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  <span>{formatTime(message.created_at)}</span>
                  {isOwn && (
                    isMessageSeen(message) ? (
                      <CheckCheck className="w-4 h-4 text-blue-300" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
      <div ref={messagesEndRef} />
    </div>
  )
}