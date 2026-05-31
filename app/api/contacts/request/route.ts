import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { targetUserId } = await request.json()

    if (!targetUserId) {
      return NextResponse.json(
        { error: '目标用户ID不能为空' },
        { status: 400 }
      )
    }

    if (targetUserId === tokenPayload.userId) {
      return NextResponse.json(
        { error: '不能添加自己为好友' },
        { status: 400 }
      )
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    })

    if (!targetUser) {
      return NextResponse.json(
        { error: '目标用户不存在' },
        { status: 404 }
      )
    }

    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: tokenPayload.userId, friendId: targetUserId },
          { userId: targetUserId, friendId: tokenPayload.userId },
        ],
      },
    })

    if (existingFriendship) {
      return NextResponse.json(
        { error: '已经是好友关系' },
        { status: 400 }
      )
    }

    const existingRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId: tokenPayload.userId, receiverId: targetUserId },
          { senderId: targetUserId, receiverId: tokenPayload.userId },
        ],
        status: 'pending',
      },
    })

    if (existingRequest) {
      return NextResponse.json(
        { error: '待处理的好友申请已存在' },
        { status: 400 }
      )
    }

    const friendRequest = await prisma.friendRequest.create({
      data: {
        senderId: tokenPayload.userId,
        receiverId: targetUserId,
        status: 'pending',
      },
    })

    return NextResponse.json({
      success: true,
      request: friendRequest,
    })
  } catch (error) {
    console.error('发送好友申请错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
