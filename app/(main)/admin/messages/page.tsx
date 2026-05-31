'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { ArrowLeft, MessageSquare, Loader2, AlertCircle, User, Search } from 'lucide-react'
import { useAuthStore } from '@/components/store/useAuthStore'

interface UserInfo {
  id: string
  username: string
  role: string
}

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  sender: {
    id: string
    username: string
  }
  receiver: {
    id: string
    username: string
  }
  createdAt: string
}

export default function MessagesAdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [users, setUsers] = useState<UserInfo[]>([])
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isChecking, setIsChecking] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const loadUsers = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
      }
    } catch (error) {
      console.error('加载用户列表失败:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const checkAdminAccess = () => {
      if (!user) {
        router.push('/login')
        return
      }
      
      if (user.role !== 'admin') {
        setIsChecking(false)
        return
      }
      
      setIsChecking(false)
      loadUsers()
    }
    
    checkAdminAccess()
  }, [user, router, loadUsers])

  const handleSelectUser = async (selectedUser: UserInfo) => {
    setIsLoadingMessages(true)
    setSelectedUser(selectedUser)
    
    try {
      const response = await fetch(`/api/admin/messages/${selectedUser.id}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
      }
    } catch (error) {
      console.error('加载消息记录失败:', error)
    } finally {
      setIsLoadingMessages(false)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  if (isChecking || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    )
  }

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <Card className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            访问被拒绝
          </h2>
          <p className="text-gray-500 mb-6">
            您没有管理员权限
          </p>
          <Button onClick={() => router.push('/chat')}>
            返回聊天
          </Button>
        </Card>
      </div>
    )
  }

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button
          variant="secondary"
          onClick={() => router.push('/admin')}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              消息监控
            </h1>
            <p className="text-sm text-gray-400">
              查看用户消息记录
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            选择用户
          </h2>
          
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索用户名..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <User className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">
                  {searchTerm ? '没有找到匹配的用户' : '暂无用户'}
                </p>
              </div>
            ) : (
              filteredUsers.map((userItem) => (
                <button
                  key={userItem.id}
                  onClick={() => handleSelectUser(userItem)}
                  className={`
                    w-full p-3 rounded-lg flex items-center gap-3 transition-all
                    ${selectedUser?.id === userItem.id 
                      ? 'bg-accent/20 border-2 border-accent' 
                      : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 border-2 border-transparent'
                    }
                    animate-fade-in
                  `}
                >
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {userItem.username}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {userItem.role === 'admin' ? '管理员' : '普通用户'}
                    </p>
                  </div>
                  {selectedUser?.id === userItem.id && (
                    <div className="w-3 h-3 rounded-full bg-accent"></div>
                  )}
                </button>
              ))
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            {selectedUser ? `${selectedUser.username} 的消息记录` : '消息记录'}
          </h2>

          {!selectedUser ? (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                请从左侧选择一个用户查看其消息记录
              </p>
            </div>
          ) : isLoadingMessages ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                该用户暂无消息记录
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {messages.map((message, index) => (
                <div 
                  key={message.id}
                  className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                        <User className="w-4 h-4 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {message.sender.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          发送给 {message.receiver.username}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">
                      {formatTime(message.createdAt)}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-3 mt-2">
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <span>消息ID: {message.id.substring(0, 8)}...</span>
                    <span>•</span>
                    <span>发送者: {message.senderId}</span>
                    <span>•</span>
                    <span>接收者: {message.receiverId}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
