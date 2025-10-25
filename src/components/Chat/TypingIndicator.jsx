export const TypingIndicator = ({ users }) => {
  if (!users || users.length === 0) return null

  const userNames = users.map(u => u.profiles?.username).filter(Boolean).join(', ')

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-muted">
      <span>{userNames} {users.length === 1 ? 'is' : 'are'} typing</span>
      <div className="flex gap-1">
        <span className="w-2 h-2 bg-muted rounded-full animate-typing" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 bg-muted rounded-full animate-typing" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 bg-muted rounded-full animate-typing" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}