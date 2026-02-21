import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        name: true,
        avatar: true,
        dniVerified: true,
        createdAt: true,
        cars: {
          where: { isAvailable: true },
          include: {
            reviews: { select: { rating: true } },
            _count: { select: { bookings: true } },
          },
        },
        reviewsReceived: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            car: {
              select: {
                id: true,
                brand: true,
                model: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            bookingsAsRequester: {
              where: { status: 'COMPLETED' },
            },
            reviewsReceived: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    const avgRating =
      user.reviewsReceived.length > 0
        ? user.reviewsReceived.reduce((acc, r) => acc + r.rating, 0) /
          user.reviewsReceived.length
        : null

    return NextResponse.json({ user: { ...user, avgRating } })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return NextResponse.json({ error: 'Error al obtener el perfil' }, { status: 500 })
  }
}
