import { Video, Phone, MoreVertical, Users } from 'lucide-react'
import { Avatar } from '../Common/Avatar'

export const ChatHeader = ({ room, onlineCount = 0 }) => {
  if (!room) return null

  return (
    <div className="border-b dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={room.name} size="md" status={onlineCount > 0 ? 'online' : 'offline'} />
          <div>
            <h2 className="font-semibold text-lg">{room.name}</h2>
            <p className="text-sm text-muted flex items-center gap-1">
              <Users className="w-3 h-3" />
              {onlineCount} online
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="btn-icon">
            <Phone className="w-5 h-5" />
          </button>
          <button className="btn-icon">
            <Video className="w-5 h-5" />
          </button>
          <button className="btn-icon">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}