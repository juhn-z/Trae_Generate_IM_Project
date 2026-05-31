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

    const members = await prisma.groupMember.findMany({
      where: { groupId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    return NextResponse.json({
      members: members.map((m) => m.user),
    })
  } catch (error) {
    console.error('获取群组成员错误:', error)
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    )
  }
}
