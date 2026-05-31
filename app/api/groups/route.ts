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

    const { name, memberIds } = await request.json()

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: '群组名称不能为空' },
        { status: 400 }
      )
    }

    if (name.trim().length > 50) {
      return NextResponse.json(
        { error: '群组名称不能超过50个字符' },
        { status: 400 }
      )
    }

    const memberIdsArray = memberIds || []
    if (memberIdsArray.length > 100) {
      return NextResponse.json(
        { error: '一个群组最多只能有100个成员' },
        { status: 400 }
      )
    }

    const validMemberIds = []

    if (memberIdsArray.length > 0) {
      const users = await prisma.user.findMany({
        where: {
          id: { in: memberIdsArray }
        },
        select: { id: true }
      })

      validMemberIds.push(...users.map(u => u.id))

      if (validMemberIds.length !== memberIdsArray.length) {
        return NextResponse.json(
          { error: '部分用户不存在' },
          { status: 400 }
        )
      }
    }

    const uniqueMemberIds = [...new Set([tokenPayload.userId, ...validMemberIds])]

    const group = await prisma.group.create({
      data: {
        name: name.trim(),
        members: {
          create: uniqueMemberIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json({ 
      success: true,
      group 
    })
  } catch (error) {
    console.error('创建群组错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const tokenPayload = await getCurrentUser()

    if (!tokenPayload) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      )
    }

    const groups = await prisma.group.findMany({
      where: {
        members: {
          some: {
            userId: tokenPayload.userId,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ groups })
  } catch (error) {
    console.error('获取群组列表错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
