'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { ArrowLeft, Send, Loader2, User } from 'lucide-react'
import { useAuthStore } from '@/components/store/useAuthStore'

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  createdAt: string
  sender: {
    id: string
    username: string
  }
}

interface UserInfo {
  id: string
  username: string
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const userId = params.userId as string
  const { user } = useAuthStore()
  
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [chatUser, setChatUser] = useState<UserInfo | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let pollInterval: NodeJS.Timeout

    const initialize = async () => {
      try {
        const [messagesRes, userRes] = await Promise.all([
          fetch(`/api/messages/${userId}`),
          fetch(`/api/contacts/${userId}`)
        ])

        if (messagesRes.ok) {
          const data = await messagesRes.json()
          setMessages(data.messages)
        }

        if (userRes.ok) {
          const data = await userRes.json()
          setChatUser(data.friend || data.user)
        }
      } catch (error) {
        console.error('加载数据失败:', error)
      } finally {
        setIsLoading(false)
      }

      pollInterval = setInterval(async () => {
        try {
          const response = await fetch(`/api/messages/${userId}`)
          if (response.ok) {
            const data = await response.json()
            setMessages(data.messages)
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
  }, [userId])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newMessage.trim()) return

    setIsSending(true)
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: userId,
          content: newMessage.trim(),
        }),
      })

      if (response.ok) {
        setNewMessage('')
        const msgRes = await fetch(`/api/messages/${userId}`)
        if (msgRes.ok) {
          const data = await msgRes.json()
          setMessages(data.messages)
        }
      }
    } catch (error) {
      console.error('发送消息失败:', error)
    } finally {
      setIsSending(false)
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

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
          onClick={() => router.push('/chat')}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {chatUser?.username || '聊天'}
            </h1>
          </div>
        </div>
      </div>

      <Card className="!p-0 !rounded-2xl overflow-hidden">
        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 border-b border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 text-center">
            与 {chatUser?.username} 的私聊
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
              
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div
                    className={`
                      max-w-[70%] px-4 py-3 rounded-2xl
                      ${isOwnMessage 
                        ? 'bg-accent text-white rounded-br-md' 
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
                      }
                      shadow-lg
                    `}
                  >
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
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="输入消息..."
              className="flex-1"
              disabled={isSending}
            />
            <Button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              isLoading={isSending}
              className="px-6"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
