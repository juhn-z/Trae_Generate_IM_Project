import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { groupId } = await params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const membership = await prisma.groupMember.findFirst({
      where: {
        groupId,
        userId: tokenPayload.userId,
      },
    })

    if (!membership) {
      return NextResponse.json(
        { error: '你不是群组成员' },
        { status: 403 }
      )
    }

    const messages = await prisma.groupMessage.findMany({
      where: { groupId },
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

    const total = await prisma.groupMessage.count({
      where: { groupId },
    })

    return NextResponse.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取群组消息错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const { groupId } = await params
    const { content, mentions } = await request.json()

    if (!content) {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      )
    }

    const membership = await prisma.groupMember.findFirst({
      where: {
        groupId,
        userId: tokenPayload.userId,
      },
    })

    if (!membership) {
      return NextResponse.json(
        { error: '你不是群组成员' },
        { status: 403 }
      )
    }

    const message = await prisma.groupMessage.create({
      data: {
        groupId,
        senderId: tokenPayload.userId,
        content,
        mentions: mentions || [],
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
    console.error('发送群组消息错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
