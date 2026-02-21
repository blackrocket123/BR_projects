import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { differenceInDays } from 'date-fns'
import { z } from 'zod'

const bookingSchema = z.object({
  carId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  message: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role') || 'requester'

    const bookings = await prisma.booking.findMany({
      where:
        role === 'owner'
          ? { car: { userId: session.user.id } }
          : { requesterId: session.user.id },
      include: {
        car: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
        requester: {
          select: {
            id: true,
            name: true,
            avatar: true,
            phone: true,
            dniVerified: true,
          },
        },
        reviews: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json({ error: 'Error al obtener reservas' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { carId, startDate, endDate, message } = bookingSchema.parse(body)

    const start = new Date(startDate)
    const end = new Date(endDate)
    const totalDays = Math.max(1, differenceInDays(end, start))

    // Get car details
    const car = await prisma.car.findUnique({
      where: { id: carId },
    })

    if (!car) {
      return NextResponse.json({ error: 'Coche no encontrado' }, { status: 404 })
    }

    // Prevent self-booking
    if (car.userId === session.user.id) {
      return NextResponse.json(
        { error: 'No puedes reservar tu propio coche' },
        { status: 400 }
      )
    }

    if (!car.isAvailable) {
      return NextResponse.json(
        { error: 'Este coche no está disponible' },
        { status: 400 }
      )
    }

    // Calculate points
    const pointsRequired = car.pointsPerDay * totalDays

    // Check user's points balance
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { points: true },
    })

    if (!user || user.points < pointsRequired) {
      return NextResponse.json(
        {
          error: `Puntos insuficientes. Necesitas ${pointsRequired} puntos pero tienes ${user?.points || 0}`,
        },
        { status: 400 }
      )
    }

    // Check for conflicting bookings (with DB-level check)
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        carId,
        status: { in: ['PENDING', 'CONFIRMED', 'ACTIVE'] },
        OR: [
          {
            startDate: { lte: end },
            endDate: { gte: start },
          },
        ],
      },
    })

    if (conflictingBooking) {
      return NextResponse.json(
        { error: 'El coche no está disponible en estas fechas' },
        { status: 409 }
      )
    }

    // Check blocked availability
    const blockedAvailability = await prisma.availability.findFirst({
      where: {
        carId,
        isBlocked: true,
        OR: [
          {
            startDate: { lte: end },
            endDate: { gte: start },
          },
        ],
      },
    })

    if (blockedAvailability) {
      return NextResponse.json(
        { error: 'El coche no está disponible en estas fechas' },
        { status: 409 }
      )
    }

    // Create booking and deduct points in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          requesterId: session.user.id,
          carId,
          startDate: start,
          endDate: end,
          totalDays,
          pointsUsed: pointsRequired,
          status: 'PENDING',
          message: message || null,
        },
      })

      return booking
    })

    return NextResponse.json({ booking: result }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }
    console.error('Error creating booking:', error)
    return NextResponse.json({ error: 'Error al crear la reserva' }, { status: 500 })
  }
}

