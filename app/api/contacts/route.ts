import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { userId: tokenPayload.userId },
          { friendId: tokenPayload.userId },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            createdAt: true,
          },
        },
        friend: {
          select: {
            id: true,
            username: true,
            createdAt: true,
          },
        },
      },
    })

    const friends = friendships.map((f) => {
      const friend = f.userId === tokenPayload.userId ? f.friend : f.user
      return friend
    })

    return NextResponse.json({ friends })
  } catch (error) {
    console.error('获取好友列表错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
