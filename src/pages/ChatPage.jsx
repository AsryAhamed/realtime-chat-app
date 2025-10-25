import { useState } from 'react'
import { Sidebar } from '../components/Sidebar/Sidebar'
import { ChatWindow } from '../components/Chat/ChatWindow'
import { useChat } from '../context/ChatContext'
import { Loader } from '../components/Common/Loader'
import { Menu } from 'lucide-react'

export const ChatPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { loading } = useChat()

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-bgLight dark:bg-bgDark">
        <Loader size="lg" />
      </div>
    )
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col">
        <div className="md:hidden p-4 border-b dark:border-gray-700 bg-white dark:bg-gray-800">
          <button onClick={() => setSidebarOpen(true)} className="btn-icon">
            <Menu className="w-6 h-6" />
          </button>
        </div>
        <ChatWindow />
      </div>
    </div>
  )
}