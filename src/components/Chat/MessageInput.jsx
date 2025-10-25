import { useState, useRef } from 'react'
import { Send, Paperclip, Smile } from 'lucide-react'
import EmojiPicker from 'emoji-picker-react'
import { useChat } from '../../context/ChatContext'

export const MessageInput = () => {
  const { sendMessage, setTyping, uploadFile } = useChat()
  const [message, setMessage] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  const handleTyping = (value) => {
    setMessage(value)
    
    setTyping(true)
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false)
    }, 1000)
  }

  const handleSend = async () => {
    if (!message.trim()) return
    
    await sendMessage(message.trim())
    setMessage('')
    setTyping(false)
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const result = await uploadFile(file)
    
    if (result) {
      await sendMessage(`📎 ${result.name}`, result.url, result.name)
    }
    
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleEmojiClick = (emojiData) => {
    setMessage(prev => prev + emojiData.emoji)
    setShowEmoji(false)
  }

  return (
    <div className="border-t dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-icon"
          disabled={uploading}
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileUpload}
        />
        
        <div className="relative">
          <button
            onClick={() => setShowEmoji(!showEmoji)}
            className="btn-icon"
          >
            <Smile className="w-5 h-5" />
          </button>
          {showEmoji && (
            <div className="absolute bottom-12 left-0 z-50">
              <EmojiPicker onEmojiClick={handleEmojiClick} theme="auto" />
            </div>
          )}
        </div>

        <input
          type="text"
          value={message}
          onChange={(e) => handleTyping(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1 input-field"
          disabled={uploading}
        />

        <button
          onClick={handleSend}
          disabled={!message.trim() || uploading}
          className="btn-primary"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}