import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ friendId: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { friendId } = await params

    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: tokenPayload.userId, friendId },
          { userId: friendId, friendId: tokenPayload.userId },
        ],
      },
    })

    if (!friendship) {
      return NextResponse.json(
        { error: '好友关系不存在' },
        { status: 404 }
      )
    }

    await prisma.friendship.delete({
      where: { id: friendship.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除好友错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
