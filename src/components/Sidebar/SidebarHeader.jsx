import { Plus, Search, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../Common/Avatar'
import { ThemeToggle } from '../ThemeToggle'

export const SidebarHeader = ({ onCreateRoom, onToggleMobile }) => {
  const { profile, signOut } = useAuth()

  return (
    <div className="p-4 border-b dark:border-gray-700 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onToggleMobile} className="md:hidden btn-icon">
            <Menu className="w-5 h-5" />
          </button>
          <Avatar 
            name={profile?.username || 'User'} 
            size="md" 
            status="online"
            imageUrl={profile?.avatar_url}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{profile?.username || 'User'}</h3>
            <p className="text-xs text-muted truncate">{profile?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button 
            onClick={onCreateRoom}
            className="btn-icon"
            title="Create Room"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Search rooms..."
          className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>
    </div>
  )
}