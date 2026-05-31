'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Shield, Users, MessageSquare, AlertCircle, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/components/store/useAuthStore'

export default function AdminPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isChecking, setIsChecking] = useState(true)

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
    }
    
    checkAdminAccess()
  }, [user, router])

  if (isChecking) {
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
            您没有管理员权限，无法访问管理面板
          </p>
          <Button onClick={() => router.push('/chat')}>
            返回聊天
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
          <Shield className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">
            管理面板
          </h1>
          <p className="text-gray-400">
            欢迎回来，管理员 {user?.username}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          className="cursor-pointer hover:scale-105 transition-transform duration-200 animate-fade-in"
          onClick={() => router.push('/admin/users')}
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
              <Users className="w-7 h-7 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                用户管理
              </h3>
              <p className="text-gray-500 mb-4">
                查看、搜索和管理所有用户账户，删除违规用户
              </p>
              <Button className="w-full">
                前往管理
              </Button>
            </div>
          </div>
        </Card>

        <Card
          className="cursor-pointer hover:scale-105 transition-transform duration-200 animate-fade-in"
          style={{ animationDelay: '50ms' }}
          onClick={() => router.push('/admin/messages')}
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-7 h-7 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                消息监控
              </h3>
              <p className="text-gray-500 mb-4">
                查看所有用户的消息记录，监控系统通信
              </p>
              <Button className="w-full">
                前往监控
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Card className="animate-fade-in" style={{ animationDelay: '100ms' }}>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          系统概览
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">当前身份</p>
            <p className="text-2xl font-bold text-accent capitalize">{user?.role}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">用户名</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.username}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">用户ID</p>
            <p className="text-lg font-mono text-gray-700 dark:text-gray-300 truncate">{user?.id}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
