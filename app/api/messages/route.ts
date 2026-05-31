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

    const { receiverId, content } = await request.json()

    if (!receiverId || !content) {
      return NextResponse.json(
        { error: '接收者ID和内容不能为空' },
        { status: 400 }
      )
    }

    if (receiverId === tokenPayload.userId) {
      return NextResponse.json(
        { error: '不能给自己发消息' },
        { status: 400 }
      )
    }

    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    })

    if (!receiver) {
      return NextResponse.json(
        { error: '接收者不存在' },
        { status: 404 }
      )
    }

    const message = await prisma.message.create({
      data: {
        senderId: tokenPayload.userId,
        receiverId,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    return NextResponse.json({ message })
  } catch (error) {
    console.error('发送消息错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}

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
    const userId = searchParams.get('userId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    if (!userId) {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: tokenPayload.userId },
            { receiverId: tokenPayload.userId },
          ],
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
            },
          },
          receiver: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
      })

      return NextResponse.json({ messages })
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: tokenPayload.userId, receiverId: userId },
          { senderId: userId, receiverId: tokenPayload.userId },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: limit,
      skip,
    })

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('获取消息错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
