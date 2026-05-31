import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { id } = await params
    const { action } = await request.json()

    if (!action || !['accept', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: '无效的操作' },
        { status: 400 }
      )
    }

    const friendRequest = await prisma.friendRequest.findUnique({
      where: { id },
    })

    if (!friendRequest) {
      return NextResponse.json(
        { error: '好友申请不存在' },
        { status: 404 }
      )
    }

    if (friendRequest.receiverId !== tokenPayload.userId) {
      return NextResponse.json(
        { error: '只能处理发给自己的申请' },
        { status: 403 }
      )
    }

    if (friendRequest.status !== 'pending') {
      return NextResponse.json(
        { error: '该申请已处理' },
        { status: 400 }
      )
    }

    if (action === 'accept') {
      await prisma.friendship.create({
        data: {
          userId: friendRequest.senderId,
          friendId: friendRequest.receiverId,
        },
      })

      await prisma.friendRequest.update({
        where: { id },
        data: { status: 'accepted' },
      })
    } else {
      await prisma.friendRequest.update({
        where: { id },
        data: { status: 'rejected' },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('处理好友申请错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { id } = await params

    const friendRequest = await prisma.friendRequest.findUnique({
      where: { id },
    })

    if (!friendRequest) {
      return NextResponse.json(
        { error: '好友申请不存在' },
        { status: 404 }
      )
    }

    if (friendRequest.senderId !== tokenPayload.userId) {
      return NextResponse.json(
        { error: '只能取消自己发送的申请' },
        { status: 403 }
      )
    }

    if (friendRequest.status !== 'pending') {
      return NextResponse.json(
        { error: '该申请已处理，无法取消' },
        { status: 400 }
      )
    }

    await prisma.friendRequest.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('取消好友申请错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
