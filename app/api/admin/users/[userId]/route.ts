import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    if (tokenPayload.role !== 'admin') {
      return NextResponse.json(
        { error: '需要管理员权限' },
        { status: 403 }
      )
    }

    const { userId } = await params

    if (userId === tokenPayload.userId) {
      return NextResponse.json(
        { error: '不能删除自己' },
        { status: 400 }
      )
    }

    const userToDelete = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!userToDelete) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }

    if (userToDelete.role === 'admin') {
      return NextResponse.json(
        { error: '不能删除其他管理员' },
        { status: 403 }
      )
    }

    await prisma.message.deleteMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
    })

    await prisma.friend.deleteMany({
      where: {
        OR: [{ userId }, { friendId: userId }],
      },
    })

    await prisma.friendRequest.deleteMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
    })

    await prisma.groupMember.deleteMany({
      where: { userId },
    })

    await prisma.groupMessage.deleteMany({
      where: { senderId: userId },
    })

    await prisma.group.deleteMany({
      where: {
        ownerId: userId,
      },
    })

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除用户错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
