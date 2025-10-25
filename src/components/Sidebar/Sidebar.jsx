import { useState } from 'react'
import { SidebarHeader } from './SidebarHeader'
import { RoomList } from './RoomList'
import { useChat } from '../../context/ChatContext'
import { X } from 'lucide-react'

export const Sidebar = ({ isOpen, onClose }) => {
  const { rooms, currentRoom, setCurrentRoom, createRoom } = useChat()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [roomName, setRoomName] = useState('')

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return
    await createRoom(roomName.trim(), 'group')
    setRoomName('')
    setShowCreateModal(false)
  }

  return (
    <>
      <div className={`${
        isOpen ? 'fixed inset-0 bg-black/50 z-40 md:hidden' : 'hidden'
      }`} onClick={onClose} />
      
      <div className={`${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      } fixed md:relative inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-900 border-r dark:border-gray-700 flex flex-col transition-transform duration-300 ease-in-out`}>
        <SidebarHeader 
          onCreateRoom={() => setShowCreateModal(true)}
          onToggleMobile={onClose}
        />
        <RoomList 
          rooms={rooms}
          currentRoom={currentRoom}
          onSelectRoom={(room) => {
            setCurrentRoom(room)
            onClose()
          }}
        />
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Create New Room</h3>
              <button onClick={() => setShowCreateModal(false)} className="btn-icon">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="Enter room name..."
              className="input-field"
              onKeyPress={(e) => e.key === 'Enter' && handleCreateRoom()}
              autoFocus
            />
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 rounded-xl border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRoom}
                disabled={!roomName.trim()}
                className="flex-1 btn-primary"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}