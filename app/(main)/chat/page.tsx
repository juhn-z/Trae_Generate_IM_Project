'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import { MessageCircle, Loader2 } from 'lucide-react'

interface Friend {
  id: string
  username: string
  createdAt: string
}

interface LastMessage {
  content: string
  createdAt: string
}

export default function ChatListPage() {
  const router = useRouter()
  const [friends, setFriends] = useState<Friend[]>([])
  const [lastMessages, setLastMessages] = useState<Record<string, LastMessage>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadChatList = async () => {
      try {
        const response = await fetch('/api/contacts')
        if (response.ok) {
          const data = await response.json()
          setFriends(data.friends)

          const messagesMap: Record<string, LastMessage> = {}
          
          for (const friend of data.friends) {
            try {
              const msgResponse = await fetch(`/api/messages/${friend.id}?limit=1`)
              if (msgResponse.ok) {
                const msgData = await msgResponse.json()
                if (msgData.messages && msgData.messages.length > 0) {
                  messagesMap[friend.id] = msgData.messages[msgData.messages.length - 1]
                }
              }
            } catch (error) {
              console.error(`获取 ${friend.username} 的消息失败:`, error)
            }
          }

          setLastMessages(messagesMap)
        }
      } catch (error) {
        console.error('加载聊天列表失败:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadChatList()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-white flex items-center gap-3">
        <MessageCircle className="w-8 h-8 text-accent" />
        聊天列表
      </h1>

      {friends.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">还没有聊天会话</p>
            <p className="text-sm text-gray-400">
              去通讯录添加好友开始聊天吧！
            </p>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="space-y-3">
            {friends.map((friend, index) => {
              const lastMsg = lastMessages[friend.id]
              
              return (
                <div
                  key={friend.id}
                  onClick={() => router.push(`/chat/${friend.id}`)}
                  className={`
                    flex items-center gap-4 p-4 rounded-lg cursor-pointer
                    bg-gray-50 dark:bg-gray-800/50 
                    hover:bg-gray-100 dark:hover:bg-gray-700/50
                    transition-all duration-200
                    animate-fade-in
                  `}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold text-xl">
                      {friend.username[0].toUpperCase()}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {friend.username}
                      </h3>
                      {lastMsg && (
                        <span className="text-xs text-gray-500">
                          {new Date(lastMsg.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      )}
                    </div>
                    
                    {lastMsg ? (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {lastMsg.content}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-400 italic">
                        暂无消息
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
