import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

const ChatContext = createContext({})

export const useChat = () => {
  const context = useContext(ChatContext)
  if (!context) throw new Error('useChat must be used within ChatProvider')
  return context
}

export const ChatProvider = ({ children }) => {
  const { user } = useAuth()
  const [rooms, setRooms] = useState([])
  const [currentRoom, setCurrentRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      setLoading(true)
      Promise.all([
        fetchRooms(),
        fetchOnlineUsers()
      ]).finally(() => {
        setLoading(false)
      })
      subscribeToOnlineUsers()
    } else {
      setLoading(false)
      setRooms([])
      setCurrentRoom(null)
      setMessages([])
      setOnlineUsers([])
    }
  }, [user])

  useEffect(() => {
    if (currentRoom && user) {
      fetchMessages(currentRoom.id)
      const unsubMessages = subscribeToMessages(currentRoom.id)
      const unsubTyping = subscribeToTyping(currentRoom.id)
      
      return () => {
        if (unsubMessages) unsubMessages()
        if (unsubTyping) unsubTyping()
      }
    }
  }, [currentRoom, user])

  const fetchRooms = async () => {
    if (!user) return
    
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select('room_id, rooms(*)')
        .eq('user_id', user.id)
      
      if (error) {
        console.error('Error fetching rooms:', error)
        return
      }
      
      if (data) {
        const roomsList = data.map(item => item.rooms).filter(Boolean)
        setRooms(roomsList)
      }
    } catch (error) {
      console.error('Exception fetching rooms:', error)
    }
  }

  const fetchMessages = async (roomId) => {
    if (!roomId) return
    
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(username, avatar_url)')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true })
      
      if (error) {
        console.error('Error fetching messages:', error)
        return
      }
      
      if (data) setMessages(data)
    } catch (error) {
      console.error('Exception fetching messages:', error)
    }
  }

  const fetchOnlineUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('status', 'online')
      
      if (error) {
        console.error('Error fetching online users:', error)
        return
      }
      
      if (data) setOnlineUsers(data)
    } catch (error) {
      console.error('Exception fetching online users:', error)
    }
  }

  const subscribeToMessages = (roomId) => {
    const subscription = supabase
      .channel(`messages:${roomId}`)
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
        async (payload) => {
          const { data } = await supabase
            .from('messages')
            .select('*, profiles(username, avatar_url)')
            .eq('id', payload.new.id)
            .single()
          
          if (data) {
            setMessages(prev => [...prev, data])
          }
        }
      )
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
        async (payload) => {
          setMessages(prev => prev.map(msg => 
            msg.id === payload.new.id ? { ...msg, ...payload.new } : msg
          ))
        }
      )
      .subscribe()

    return () => supabase.removeChannel(subscription)
  }

  const subscribeToTyping = (roomId) => {
    const subscription = supabase
      .channel(`typing:${roomId}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'typing_indicators', filter: `room_id=eq.${roomId}` },
        async () => {
          const { data } = await supabase
            .from('typing_indicators')
            .select('*, profiles(username)')
            .eq('room_id', roomId)
            .neq('user_id', user.id)
          
          if (data) setTypingUsers(data)
        }
      )
      .subscribe()

    return () => supabase.removeChannel(subscription)
  }

  const subscribeToOnlineUsers = () => {
    const subscription = supabase
      .channel('online-users')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          fetchOnlineUsers()
        }
      )
      .subscribe()

    return () => supabase.removeChannel(subscription)
  }

  const sendMessage = async (content, fileUrl = null, fileName = null) => {
    if (!currentRoom || !user) return

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          room_id: currentRoom.id,
          user_id: user.id,
          content,
          file_url: fileUrl,
          file_name: fileName,
          seen_by: [user.id]
        })

      if (error) {
        console.error('Error sending message:', error)
      }
    } catch (error) {
      console.error('Exception sending message:', error)
    }
  }

  const markAsSeen = async (messageId) => {
    if (!user) return

    const message = messages.find(m => m.id === messageId)
    if (!message || message.seen_by?.includes(user.id)) return

    try {
      const { error } = await supabase
        .from('messages')
        .update({ seen_by: [...(message.seen_by || []), user.id] })
        .eq('id', messageId)

      if (error) {
        console.error('Error marking as seen:', error)
      }
    } catch (error) {
      console.error('Exception marking as seen:', error)
    }
  }

  const setTyping = async (isTyping) => {
    if (!currentRoom || !user) return

    try {
      if (isTyping) {
        await supabase
          .from('typing_indicators')
          .upsert({ 
            room_id: currentRoom.id, 
            user_id: user.id,
            updated_at: new Date().toISOString()
          })
      } else {
        await supabase
          .from('typing_indicators')
          .delete()
          .eq('room_id', currentRoom.id)
          .eq('user_id', user.id)
      }
    } catch (error) {
      console.error('Exception setting typing:', error)
    }
  }

  const createRoom = async (name, type = 'group') => {
    if (!user) {
      console.error('No user found')
      return null
    }

    try {
      // Step 1: Create the room
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .insert({ name, type, created_by: user.id })
        .select()
        .single()

      if (roomError) {
        console.error('Error creating room:', roomError)
        alert('Failed to create room. Check console for details.')
        return null
      }

      console.log('Room created:', roomData)

      if (roomData) {
        // Step 2: Add current user as a member
        const { error: memberError } = await supabase
          .from('room_members')
          .insert({ room_id: roomData.id, user_id: user.id })

        if (memberError) {
          console.error('Error adding member:', memberError)
          alert('Room created but failed to add you as member.')
          return null
        }

        console.log('User added as member')

        // Step 3: Refresh rooms list
        await fetchRooms()
        
        // Step 4: Auto-select the new room
        setCurrentRoom(roomData)
        
        console.log('Room creation successful!')
        return roomData
      }
    } catch (error) {
      console.error('Exception creating room:', error)
      alert('An error occurred while creating room.')
      return null
    }
  }

  const joinRoom = async (roomId) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('room_members')
        .insert({ room_id: roomId, user_id: user.id })

      if (error) {
        console.error('Error joining room:', error)
        return
      }

      await fetchRooms()
    } catch (error) {
      console.error('Exception joining room:', error)
    }
  }

  const uploadFile = async (file) => {
    if (!user) return null

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Upload error:', uploadError)
        return null
      }

      const { data } = supabase.storage
        .from('chat-files')
        .getPublicUrl(filePath)

      return { url: data.publicUrl, name: file.name }
    } catch (error) {
      console.error('Exception uploading file:', error)
      return null
    }
  }

  const value = {
    rooms,
    currentRoom,
    setCurrentRoom,
    messages,
    typingUsers,
    onlineUsers,
    sendMessage,
    markAsSeen,
    setTyping,
    createRoom,
    joinRoom,
    uploadFile,
    loading
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}