'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/useToast'
import { 
  Search, 
  UserPlus, 
  Check, 
  X, 
  MessageCircle, 
  Trash2, 
  Users, 
  Loader2,
  Clock,
  Send,
  UserCheck
} from 'lucide-react'

interface Friend {
  id: string
  username: string
  createdAt: string
}

interface FriendRequest {
  id: string
  sender: {
    id: string
    username: string
    createdAt: string
  }
}

interface SentFriendRequest {
  id: string
  receiver: {
    id: string
    username: string
    createdAt: string
  }
}

interface SearchResult {
  id: string
  username: string
  createdAt: string
  status: 'unknown' | 'friend' | 'sent' | 'received'
  requestId?: string
}

export default function ContactsPage() {
  const router = useRouter()
  const toast = useToast()
  const [friends, setFriends] = useState<Friend[]>([])
  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [sentRequests, setSentRequests] = useState<SentFriendRequest[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showSearch, setShowSearch] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [friendsRes, requestsRes, sentRequestsRes] = await Promise.all([
          fetch('/api/contacts'),
          fetch('/api/contacts/requests'),
          fetch('/api/contacts/requests/sent'),
        ])

        if (friendsRes.ok) {
          const data = await friendsRes.json()
          setFriends(data.friends || [])
        }

        if (requestsRes.ok) {
          const data = await requestsRes.json()
          setRequests(data.requests || [])
        }

        if (sentRequestsRes.ok) {
          const data = await sentRequestsRes.json()
          setSentRequests(data.requests || [])
        }
      } catch (error) {
        console.error('加载数据失败:', error)
        toast.error('加载数据失败')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [toast])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        try {
          const response = await fetch(`/api/contacts/search?q=${searchQuery}`)
          if (response.ok) {
            const data = await response.json()
            setSearchResults(data.users || [])
          }
        } catch (error) {
          console.error('搜索失败:', error)
        }
      } else {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleAddFriend = async (userId: string) => {
    setActionLoading(userId)
    try {
      const response = await fetch('/api/contacts/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      })

      if (response.ok) {
        toast.success('好友申请已发送')
        setSearchResults(searchResults.map((r) => 
          r.id === userId 
            ? { ...r, status: 'sent' } 
            : r
        ))
        setSearchQuery('')
        setShowSearch(false)
        await reloadData()
      } else {
        const data = await response.json()
        toast.error(data.error || '发送申请失败')
      }
    } catch (error) {
      console.error('添加好友失败:', error)
      toast.error('添加好友失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleAcceptRequest = async (requestId: string) => {
    setActionLoading(requestId)
    try {
      const response = await fetch(`/api/contacts/request/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept' }),
      })

      if (response.ok) {
        toast.success('好友申请已接受')
        await reloadData()
      } else {
        const data = await response.json()
        toast.error(data.error || '接受申请失败')
      }
    } catch (error) {
      console.error('接受申请失败:', error)
      toast.error('接受申请失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    setActionLoading(requestId)
    try {
      const response = await fetch(`/api/contacts/request/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' }),
      })

      if (response.ok) {
        toast.success('好友申请已拒绝')
        await reloadData()
      } else {
        const data = await response.json()
        toast.error(data.error || '拒绝申请失败')
      }
    } catch (error) {
      console.error('拒绝申请失败:', error)
      toast.error('拒绝申请失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCancelRequest = async (requestId: string) => {
    setActionLoading(requestId)
    try {
      const response = await fetch(`/api/contacts/request/${requestId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('好友申请已取消')
        await reloadData()
      } else {
        const data = await response.json()
        toast.error(data.error || '取消申请失败')
      }
    } catch (error) {
      console.error('取消申请失败:', error)
      toast.error('取消申请失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteFriend = async (friendId: string) => {
    if (!confirm('确定要删除该好友吗？')) return

    setActionLoading(friendId)
    try {
      const response = await fetch(`/api/contacts/${friendId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('已删除好友')
        await reloadData()
      } else {
        const data = await response.json()
        toast.error(data.error || '删除失败')
      }
    } catch (error) {
      console.error('删除好友失败:', error)
      toast.error('删除好友失败')
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'friend':
        return '已是好友'
      case 'sent':
        return '已发送申请'
      case 'received':
        return '收到申请'
      default:
        return ''
    }
  }

  const reloadData = async () => {
    const [friendsRes, requestsRes, sentRequestsRes] = await Promise.all([
      fetch('/api/contacts'),
      fetch('/api/contacts/requests'),
      fetch('/api/contacts/requests/sent'),
    ])

    if (friendsRes.ok) {
      const data = await friendsRes.json()
      setFriends(data.friends || [])
    }

    if (requestsRes.ok) {
      const data = await requestsRes.json()
      setRequests(data.requests || [])
    }

    if (sentRequestsRes.ok) {
      const data = await sentRequestsRes.json()
      setSentRequests(data.requests || [])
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
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-accent" />
          通讯录
        </h1>
        <Button onClick={() => setShowSearch(!showSearch)}>
          <UserPlus className="w-4 h-4 mr-2" />
          添加好友
        </Button>
      </div>

      {showSearch && (
        <Card className="animate-slide-in">
          <div className="space-y-4">
            <Input
              placeholder="搜索用户名..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-5 h-5" />}
            />
            
            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {user.username[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.username}
                        </p>
                        {getStatusText(user.status) && (
                          <p className="text-sm text-gray-500">
                            {getStatusText(user.status)}
                          </p>
                        )}
                      </div>
                    </div>
                    {user.status === 'unknown' && (
                      <Button
                        size="sm"
                        onClick={() => handleAddFriend(user.id)}
                        disabled={actionLoading === user.id}
                        isLoading={actionLoading === user.id}
                      >
                        添加好友
                      </Button>
                    )}
                    {user.status === 'sent' && user.requestId && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCancelRequest(user.requestId!)}
                        disabled={actionLoading === user.requestId}
                        isLoading={actionLoading === user.requestId}
                      >
                        取消申请
                      </Button>
                    )}
                    {user.status === 'received' && user.requestId && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          onClick={() => handleAcceptRequest(user.requestId!)}
                          disabled={actionLoading === user.requestId}
                          isLoading={actionLoading === user.requestId}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleRejectRequest(user.requestId!)}
                          disabled={actionLoading === user.requestId}
                          isLoading={actionLoading === user.requestId}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                    {user.status === 'friend' && (
                      <Button
                        size="sm"
                        onClick={() => router.push(`/chat/${user.id}`)}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}

      {requests.length > 0 && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-accent" />
            收到的好友申请 ({requests.length})
          </h2>
          <div className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg animate-fade-in"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {request.sender.username[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {request.sender.username}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(request.sender.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleAcceptRequest(request.id)}
                    disabled={actionLoading === request.id}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleRejectRequest(request.id)}
                    disabled={actionLoading === request.id}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {sentRequests.length > 0 && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Send className="w-5 h-5 text-accent" />
            发送的好友申请 ({sentRequests.length})
          </h2>
          <div className="space-y-3">
            {sentRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg animate-fade-in"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {request.receiver.username[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {request.receiver.username}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      等待接受
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleCancelRequest(request.id)}
                  disabled={actionLoading === request.id}
                >
                  取消申请
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          我的好友 ({friends.length})
        </h2>
        
        {friends.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">还没有好友，添加一些吧！</p>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors animate-fade-in"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">
                      {friend.username[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {friend.username}
                    </p>
                    <p className="text-sm text-gray-500">
                      添加于 {new Date(friend.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => router.push(`/chat/${friend.id}`)}
                  >
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDeleteFriend(friend.id)}
                    disabled={actionLoading === friend.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
