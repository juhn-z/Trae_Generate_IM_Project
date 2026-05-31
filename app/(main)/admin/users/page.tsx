'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { ArrowLeft, Users, Loader2, AlertCircle, Trash2, Shield, User } from 'lucide-react'
import { useAuthStore } from '@/components/store/useAuthStore'

interface UserInfo {
  id: string
  username: string
  role: string
  createdAt: string
  _count: {
    sentMessages: number
    receivedMessages: number
  }
}

export default function UsersAdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [users, setUsers] = useState<UserInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isChecking, setIsChecking] = useState(true)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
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

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('确定要删除该用户吗？此操作不可撤销。')) {
      return
    }

    setDeletingUserId(userId)
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setUsers(users.filter(u => u.id !== userId))
      } else {
        const data = await response.json()
        alert(data.error || '删除用户失败')
      }
    } catch (error) {
      console.error('删除用户失败:', error)
      alert('删除用户失败，请稍后重试')
    } finally {
      setDeletingUserId(null)
    }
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
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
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
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              用户管理
            </h1>
            <p className="text-sm text-gray-400">
              共 {users.length} 位用户
            </p>
          </div>
        </div>
      </div>

      <Card>
        <div className="mb-6">
          <input
            type="text"
            placeholder="搜索用户名或角色..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {searchTerm ? '没有找到匹配的用户' : '暂无用户'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    用户名
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    角色
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    注册时间
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    消息统计
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((userItem, index) => (
                  <tr 
                    key={userItem.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                          {userItem.role === 'admin' ? (
                            <Shield className="w-5 h-5 text-accent" />
                          ) : (
                            <User className="w-5 h-5 text-accent" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {userItem.username}
                          </p>
                          <p className="text-xs text-gray-500 font-mono">
                            {userItem.id.substring(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`
                        inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
                        ${userItem.role === 'admin' 
                          ? 'bg-accent/20 text-accent' 
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }
                      `}>
                        {userItem.role === 'admin' ? (
                          <Shield className="w-3 h-3" />
                        ) : null}
                        {userItem.role === 'admin' ? '管理员' : '普通用户'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(userItem.createdAt).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">
                        <p className="text-gray-600 dark:text-gray-400">
                          发送: <span className="font-medium text-gray-900 dark:text-white">{userItem._count.sentMessages}</span>
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          接收: <span className="font-medium text-gray-900 dark:text-white">{userItem._count.receivedMessages}</span>
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {userItem.id !== user?.id && (
                        <Button
                          variant="secondary"
                          onClick={() => handleDeleteUser(userItem.id)}
                          disabled={deletingUserId === userItem.id}
                          isLoading={deletingUserId === userItem.id}
                          className="p-2 text-red-500 hover:text-red-600 hover:border-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
