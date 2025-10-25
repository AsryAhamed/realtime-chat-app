const colors = [
  'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
  'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
]

export const Avatar = ({ name, size = 'md', status = null, imageUrl = null }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl'
  }

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '??'
  }

  const getColorClass = (name) => {
    const index = name?.charCodeAt(0) % colors.length || 0
    return colors[index]
  }

  return (
    <div className="relative inline-block">
      <div className={`${sizeClasses[size]} rounded-full flex items-center justify-center text-white font-bold ${imageUrl ? '' : getColorClass(name)} overflow-hidden shadow-md`}>
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          getInitials(name)
        )}
      </div>
      {status && (
        <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${
          status === 'online' ? 'bg-green-500' : 'bg-gray-400'
        }`} />
      )}
    </div>
  )
}