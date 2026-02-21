import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { POINTS_TABLE } from '@/lib/points'
import { CarCategory } from '@prisma/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const car = await prisma.car.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            dniVerified: true,
            createdAt: true,
            _count: {
              select: {
                cars: true,
                bookingsAsRequester: true,
              },
            },
          },
        },
        reviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        availability: {
          where: {
            endDate: { gte: new Date() },
          },
        },
        _count: {
          select: {
            reviews: true,
            bookings: { where: { status: 'COMPLETED' } },
          },
        },
      },
    })

    if (!car) {
      return NextResponse.json({ error: 'Coche no encontrado' }, { status: 404 })
    }

    const avgRating =
      car.reviews.length > 0
        ? car.reviews.reduce((acc, r) => acc + r.rating, 0) / car.reviews.length
        : null

    return NextResponse.json({ car: { ...car, avgRating } })
  } catch (error) {
    console.error('Error fetching car:', error)
    return NextResponse.json({ error: 'Error al obtener el coche' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const car = await prisma.car.findUnique({ where: { id: params.id } })
    if (!car) {
      return NextResponse.json({ error: 'Coche no encontrado' }, { status: 404 })
    }

    if (car.userId !== session.user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const body = await request.json()

    const updatedCar = await prisma.car.update({
      where: { id: params.id },
      data: {
        ...body,
        pointsPerDay: body.category
          ? POINTS_TABLE[body.category as CarCategory]
          : car.pointsPerDay,
      },
    })

    return NextResponse.json({ car: updatedCar })
  } catch (error) {
    console.error('Error updating car:', error)
    return NextResponse.json({ error: 'Error al actualizar el coche' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const car = await prisma.car.findUnique({ where: { id: params.id } })
    if (!car) {
      return NextResponse.json({ error: 'Coche no encontrado' }, { status: 404 })
    }

    if (car.userId !== session.user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Check for active bookings
    const activeBookings = await prisma.booking.findFirst({
      where: {
        carId: params.id,
        status: { in: ['PENDING', 'CONFIRMED', 'ACTIVE'] },
      },
    })

    if (activeBookings) {
      return NextResponse.json(
        { error: 'No puedes eliminar el coche con reservas activas' },
        { status: 400 }
      )
    }

    await prisma.car.delete({ where: { id: params.id } })

    return NextResponse.json({ message: 'Coche eliminado correctamente' })
  } catch (error) {
    console.error('Error deleting car:', error)
    return NextResponse.json({ error: 'Error al eliminar el coche' }, { status: 500 })
  }
}
