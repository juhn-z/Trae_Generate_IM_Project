'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/useToast'
import { 
  Group, 
  UserPlus, 
  Loader2, 
  Users, 
  X, 
  Search, 
  CheckCircle2, 
  MessageSquare,
  Plus
} from 'lucide-react'

interface GroupMember {
  id: string
  userId: string
  user: {
    id: string
    username: string
  }
}

interface GroupType {
  id: string
  name: string
  createdAt: string
  members: GroupMember[]
  _count: {
    messages: number
  }
}

interface Friend {
  id: string
  username: string
}

export default function GroupsPage() {
  const router = useRouter()
  const toast = useToast()
  const [groups, setGroups] = useState<GroupType[]>([])
  const [friends, setFriends] = useState<Friend[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  const filteredFriends = friends.filter(friend =>
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    const loadData = async () => {
      try {
        const [groupsRes, friendsRes] = await Promise.all([
          fetch('/api/groups'),
          fetch('/api/contacts')
        ])

        if (groupsRes.ok) {
          const data = await groupsRes.json()
          setGroups(data.groups || [])
        }

        if (friendsRes.ok) {
          const data = await friendsRes.json()
          setFriends(data.friends || [])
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

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newGroupName.trim()) {
      toast.error('请输入群组名称')
      return
    }

    if (newGroupName.trim().length > 50) {
      toast.error('群组名称不能超过50个字符')
      return
    }

    if (selectedMembers.length > 100) {
      toast.error('一个群组最多只能有100个成员')
      return
    }

    setIsCreating(true)
    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newGroupName.trim(),
          memberIds: selectedMembers,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('群组创建成功！')
        setShowCreateModal(false)
        setNewGroupName('')
        setSelectedMembers([])
        setSearchQuery('')
        
        if (data.group && data.group.id) {
          router.push(`/groups/${data.group.id}`)
        } else {
          const [groupsRes] = await Promise.all([
            fetch('/api/groups')
          ])
          if (groupsRes.ok) {
            const data = await groupsRes.json()
            setGroups(data.groups || [])
          }
        }
      } else {
        toast.error(data.error || '创建群组失败')
      }
    } catch (error) {
      console.error('创建群组失败:', error)
      toast.error('创建群组失败')
    } finally {
      setIsCreating(false)
    }
  }

  const toggleMember = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    )
  }

  const selectAll = () => {
    if (selectedMembers.length === friends.length) {
      setSelectedMembers([])
    } else {
      setSelectedMembers(friends.map(f => f.id))
    }
  }

  const resetCreateModal = () => {
    setShowCreateModal(false)
    setNewGroupName('')
    setSelectedMembers([])
    setSearchQuery('')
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
          <Group className="w-8 h-8 text-accent" />
          群组列表
        </h1>
        <Button onClick={() => setShowCreateModal(true)}>
          <UserPlus className="w-4 h-4 mr-2" />
          创建群组
        </Button>
      </div>

      {groups.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Group className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              还没有加入任何群组
            </h3>
            <p className="text-gray-500 mb-6">
              创建一个群组，和朋友们一起聊天吧！
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <UserPlus className="w-4 h-4 mr-2" />
              创建群组
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group, index) => (
            <Card
              key={group.id}
              className="cursor-pointer hover:scale-105 transition-transform duration-200 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => router.push(`/groups/${group.id}`)}
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <Group className="w-7 h-7 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {group.name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{group.members.length} 人</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>{group._count.messages} 条消息</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    创建于 {new Date(group.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg animate-slide-in max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                创建新群组
              </h2>
              <button
                onClick={resetCreateModal}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="flex flex-col flex-1 overflow-hidden">
              <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                <Input
                  label="群组名称"
                  placeholder="请输入群组名称"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  maxLength={50}
                  helperText={`${newGroupName.length}/50`}
                  required
                />

                {friends.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        选择成员
                      </label>
                      <button
                        type="button"
                        onClick={selectAll}
                        className="text-sm text-accent hover:text-accent-hover transition-colors"
                      >
                        {selectedMembers.length === friends.length
                          ? '取消全选'
                          : '全选'
                        }
                      </button>
                    </div>

                    <Input
                      placeholder="搜索好友..."
                      icon={<Search className="w-4 h-4" />}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />

                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {filteredFriends.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">
                          {searchQuery ? '没有找到匹配的好友' : '还没有好友'}
                        </p>
                      ) : (
                        filteredFriends.map((friend) => (
                          <label
                            key={friend.id}
                            className={`
                              flex items-center gap-3 p-3 rounded-lg cursor-pointer
                              transition-all duration-150
                              ${selectedMembers.includes(friend.id)
                                ? 'bg-accent/10 border-2 border-accent'
                                : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 border-2 border-transparent'
                              }
                            `}
                          >
                            <div className="relative">
                              <input
                                type="checkbox"
                                checked={selectedMembers.includes(friend.id)}
                                onChange={() => toggleMember(friend.id)}
                                className="w-4 h-4 text-accent rounded focus:ring-accent opacity-0 absolute inset-0"
                              />
                              {selectedMembers.includes(friend.id) && (
                                <div className="w-4 h-4 bg-accent rounded flex items-center justify-center">
                                  <CheckCircle2 className="w-3 h-3 text-white" />
                                </div>
                              )}
                              {!selectedMembers.includes(friend.id) && (
                                <div className="w-4 h-4 border-2 border-gray-300 dark:border-gray-600 rounded" />
                              )}
                            </div>
                            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                              <span className="text-accent font-semibold text-sm">
                                {friend.username[0].toUpperCase()}
                              </span>
                            </div>
                            <span className="text-gray-900 dark:text-white flex-1">
                              {friend.username}
                            </span>
                          </label>
                        ))
                      )}
                    </div>

                    {selectedMembers.length > 0 && (
                      <div className="p-3 bg-gray-50 dark:bg-gray-800/30 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          已选择 {selectedMembers.length} 位好友
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-6 mt-2 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={resetCreateModal}
                  className="flex-1"
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating}
                  isLoading={isCreating}
                  className="flex-1"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  创建
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
