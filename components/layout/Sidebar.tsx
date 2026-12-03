'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/components/store/useAuthStore'
import { 
  Users, 
  MessageCircle, 
  Group, 
  Shield, 
  LogOut, 
  User 
} from 'lucide-react'
import { useState } from 'react'

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      logout()
      router.push('/login')
    } catch (error) {
      console.error('退出登录失败:', error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const navItems = [
    { href: '/contacts', icon: Users, label: '通讯录' },
    { href: '/chat', icon: MessageCircle, label: '聊天' },
    { href: '/groups', icon: Group, label: '群组' },
  ]

  if (user?.role === 'admin') {
    navItems.push({ href: '/admin', icon: Shield, label: '管理员面板' })
  }

  return (
    <aside className="w-64 bg-primary h-screen left-0 top-0 flex flex-col shadow-2xl">
      <div className="p-6 border-b border-gray-700/50">
        <h1 className="text-2xl font-bold text-white flex items-center justify-center gap-4 h-36">
          <MessageCircle className="w-8 h-8 text-accent" />
          即时通讯
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto border-white border-top-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center justify-start gap-3 pl-4 py-3 h-16 rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                  : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-700/50 space-y-3">
        <div className="flex items-center gap-3 px-4 py-3 bg-gray-800/50 rounded-lg">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate">
              {user?.username}
            </p>
            <p className="text-xs text-gray-400">
              {user?.role === 'admin' ? '管理员' : '用户'}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">退出登录</span>
        </button>
      </div>
    </aside>
  )
}
