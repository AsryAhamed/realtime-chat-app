import { MessageCircle, Hash } from 'lucide-react'
import { Avatar } from '../Common/Avatar'

export const RoomList = ({ rooms, currentRoom, onSelectRoom }) => {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-2 space-y-1">
        {rooms.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No rooms yet</p>
            <p className="text-xs">Create one to get started!</p>
          </div>
        ) : (
          rooms.map(room => (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 ${
                currentRoom?.id === room.id 
                  ? 'bg-primary/10 dark:bg-primary/20 border-l-4 border-primary' 
                  : ''
              }`}
            >
              <div className="shrink-0">
                {room.type === 'direct' ? (
                  <Avatar name={room.name} size="md" status="online" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-primary to-secondary flex items-center justify-center">
                    <Hash className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-sm truncate">{room.name}</h4>
                  <span className="text-xs text-muted">12:30 PM</span>
                </div>
                <p className="text-xs text-muted truncate">Last message preview...</p>
              </div>
              
              {room.type === 'group' && (
                <div className="shrink-0">
                  <div className="bg-primary text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                    3
                  </div>
                </div>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  )
}