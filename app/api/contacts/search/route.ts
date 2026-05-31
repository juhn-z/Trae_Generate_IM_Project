import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: '搜索关键词至少需要2个字符' },
        { status: 400 }
      )
    }

    const users = await prisma.user.findMany({
      where: {
        username: {
          contains: query,
          mode: 'insensitive',
        },
        id: {
          not: tokenPayload.userId,
        },
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
      },
      take: 20,
    })

    const userIds = users.map((u) => u.id)

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { userId: tokenPayload.userId, friendId: { in: userIds } },
          { userId: { in: userIds }, friendId: tokenPayload.userId },
        ],
      },
    })

    const friendIds = new Set<string>()
    friendships.forEach((f) => {
      if (f.userId === tokenPayload.userId) {
        friendIds.add(f.friendId)
      } else {
        friendIds.add(f.userId)
      }
    })

    const friendRequests = await prisma.friendRequest.findMany({
      where: {
        OR: [
          { senderId: tokenPayload.userId, receiverId: { in: userIds } },
          { senderId: { in: userIds }, receiverId: tokenPayload.userId },
        ],
        status: 'pending',
      },
    })

    const sentRequests = new Map<string, string>()
    const receivedRequests = new Map<string, string>()
    friendRequests.forEach((r) => {
      if (r.senderId === tokenPayload.userId) {
        sentRequests.set(r.receiverId, r.id)
      } else {
        receivedRequests.set(r.senderId, r.id)
      }
    })

    const usersWithStatus = users.map((user) => {
      const status: 'unknown' | 'friend' | 'sent' | 'received' = 
        friendIds.has(user.id) ? 'friend' :
        sentRequests.has(user.id) ? 'sent' :
        receivedRequests.has(user.id) ? 'received' :
        'unknown'

      return {
        ...user,
        status,
        requestId: sentRequests.get(user.id) || receivedRequests.get(user.id),
      }
    })

    return NextResponse.json({ users: usersWithStatus })
  } catch (error) {
    console.error('搜索用户错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
