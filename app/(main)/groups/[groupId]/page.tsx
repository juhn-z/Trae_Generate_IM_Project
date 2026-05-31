'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ArrowLeft, Send, Loader2, Users, AtSign } from 'lucide-react'
import { useAuthStore } from '@/components/store/useAuthStore'

interface Member {
  id: string
  username: string
}

interface GroupMessage {
  id: string
  content: string
  senderId: string
  sender: {
    id: string
    username: string
  }
  mentions: string[]
  createdAt: string
}

interface Group {
  id: string
  name: string
}

export default function GroupChatPage() {
  const params = useParams()
  const router = useRouter()
  const groupId = params.groupId as string
  const { user } = useAuthStore()
  
  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [messages, setMessages] = useState<GroupMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [showMentions, setShowMentions] = useState(false)
  const [mentionSearch, setMentionSearch] = useState('')
  const [mentionPosition, setMentionPosition] = useState(0)
  const [selectedMentions, setSelectedMentions] = useState<string[]>([])
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let pollInterval: NodeJS.Timeout

    const initialize = async () => {
      try {
        const [groupRes, membersRes, messagesRes] = await Promise.all([
          fetch('/api/groups'),
          fetch(`/api/groups/${groupId}/members`),
          fetch(`/api/groups/${groupId}/messages`)
        ])

        if (groupRes.ok) {
          const data = await groupRes.json()
          const foundGroup = data.groups?.find((g: Group) => g.id === groupId)
          if (foundGroup) {
            setGroup(foundGroup)
          }
        }

        if (membersRes.ok) {
          const data = await membersRes.json()
          setMembers(data.members || [])
        }

        if (messagesRes.ok) {
          const data = await messagesRes.json()
          setMessages(data.messages || [])
        }
      } catch (error) {
        console.error('加载数据失败:', error)
      } finally {
        setIsLoading(false)
      }

      pollInterval = setInterval(async () => {
        try {
          const response = await fetch(`/api/groups/${groupId}/messages`)
          if (response.ok) {
            const data = await response.json()
            setMessages(data.messages || [])
          }
        } catch (error) {
          console.error('轮询消息失败:', error)
        }
      }, 3000)
    }

    initialize()

    return () => {
      if (pollInterval) clearInterval(pollInterval)
    }
  }, [groupId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const cursorPos = e.target.selectionStart || 0
    
    setNewMessage(value)
    
    const textBeforeCursor = value.substring(0, cursorPos)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')
    
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1)
      const hasSpace = textAfterAt.includes(' ')
      
      if (!hasSpace) {
        setShowMentions(true)
        setMentionSearch(textAfterAt)
        setMentionPosition(lastAtIndex)
      } else {
        setShowMentions(false)
        setMentionSearch('')
      }
    } else {
      setShowMentions(false)
      setMentionSearch('')
    }
  }

  const handleSelectMention = (member: Member) => {
    const beforeAt = newMessage.substring(0, mentionPosition)
    const afterMention = newMessage.substring(newMessage.indexOf('@', mentionPosition))
    const afterMentionText = afterMention.substring(afterMention.indexOf(' ') === -1 ? afterMention.length : afterMention.indexOf(' ') + 1)
    
    const newMessageText = `${beforeAt}@${member.username} ${afterMentionText}`.trim()
    setNewMessage(newMessageText)
    setShowMentions(false)
    setMentionSearch('')
    setSelectedMentions([...selectedMentions, member.id])
    
    setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newMessage.trim()) return

    setIsSending(true)
    try {
      const response = await fetch(`/api/groups/${groupId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage.trim(),
          mentions: selectedMentions,
        }),
      })

      if (response.ok) {
        setNewMessage('')
        setSelectedMentions([])
        const msgRes = await fetch(`/api/groups/${groupId}/messages`)
        if (msgRes.ok) {
          const data = await msgRes.json()
          setMessages(data.messages || [])
        }
      }
    } catch (error) {
      console.error('发送消息失败:', error)
    } finally {
      setIsSending(false)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) {
      return '刚刚'
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)} 分钟前`
    } else if (diff < 86400000) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    } else {
      return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    }
  }

  const filteredMembers = members.filter(member => 
    member.username.toLowerCase().includes(mentionSearch.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button
          variant="secondary"
          onClick={() => router.push('/groups')}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {group?.name || '群组聊天'}
            </h1>
            <p className="text-sm text-gray-400">
              {members.length} 位成员
            </p>
          </div>
        </div>
      </div>

      <Card className="!p-0 !rounded-2xl overflow-hidden">
        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 border-b border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 text-center">
            群组成员：{members.map(m => m.username).join('、')}
          </p>
        </div>

        <div 
          className="h-[500px] overflow-y-auto p-6 space-y-4"
          style={{ 
            background: 'linear-gradient(180deg, rgba(26, 26, 46, 0.02) 0%, rgba(22, 199, 154, 0.02) 100%)' 
          }}
        >
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-400 text-center">
                还没有消息，开始聊天吧！
              </p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isOwnMessage = message.senderId === user?.id
              const isMentioned = message.mentions?.includes(user?.id || '')
              
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="max-w-[70%] flex flex-col gap-2">
                    {!isOwnMessage && (
                      <p className="text-xs text-gray-500 font-medium px-2">
                        {message.sender.username}
                      </p>
                    )}
                    <div
                      className={`
                        relative px-4 py-3 rounded-2xl
                        ${isOwnMessage 
                          ? 'bg-accent text-white rounded-br-md' 
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
                        }
                        ${isMentioned ? 'ring-2 ring-yellow-400' : ''}
                        shadow-lg
                      `}
                    >
                      {isMentioned && !isOwnMessage && (
                        <div className="absolute -top-1 -right-1 bg-yellow-400 text-xs px-2 py-0.5 rounded-full text-yellow-900 font-semibold">
                          @
                        </div>
                      )}
                      <p className="text-sm md:text-base whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                      <p 
                        className={`
                          text-xs mt-2
                          ${isOwnMessage ? 'text-white/70' : 'text-gray-500'}
                        `}
                      >
                        {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 relative">
          {showMentions && filteredMembers.length > 0 && (
            <div className="absolute bottom-full left-6 right-6 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto animate-slide-in">
              <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 text-sm text-gray-500">
                <AtSign className="w-4 h-4" />
                <span>选择要 @ 的成员</span>
              </div>
              {filteredMembers.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleSelectMention(member)}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent font-semibold text-sm">
                      {member.username[0].toUpperCase()}
                    </span>
                  </div>
                  <span className="text-gray-900 dark:text-white font-medium">
                    @{member.username}
                  </span>
                  {selectedMentions.includes(member.id) && (
                    <span className="ml-auto text-xs bg-accent/20 text-accent px-2 py-1 rounded-full">
                      已选择
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <div className="relative flex-1">
              <Input
                ref={inputRef}
                value={newMessage}
                onChange={handleInputChange}
                placeholder="输入消息... 输入 @ 提及成员"
                className="w-full pr-12"
                disabled={isSending}
              />
              {newMessage.includes('@') && (
                <button
                  type="button"
                  onClick={() => setShowMentions(!showMentions)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-accent hover:text-accent/80 transition-colors"
                >
                  <AtSign className="w-5 h-5" />
                </button>
              )}
            </div>
            <Button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              isLoading={isSending}
              className="px-6"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
          
          {selectedMentions.length > 0 && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-500">已提及：</span>
              {selectedMentions.map((mentionId) => {
                const member = members.find(m => m.id === mentionId)
                return member ? (
                  <span 
                    key={mentionId}
                    className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full"
                  >
                    @{member.username}
                  </span>
                ) : null
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
