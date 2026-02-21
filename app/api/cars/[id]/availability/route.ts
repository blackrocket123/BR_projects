import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from')
    const to = searchParams.get('to')

    const where: any = { carId: params.id }

    if (from && to) {
      where.OR = [
        {
          startDate: { lte: new Date(to) },
          endDate: { gte: new Date(from) },
        },
      ]
    } else {
      where.endDate = { gte: new Date() }
    }

    // Get blocked dates from availability model
    const blockedDates = await prisma.availability.findMany({
      where: { ...where, isBlocked: true },
    })

    // Get booked dates from confirmed/active bookings
    const bookings = await prisma.booking.findMany({
      where: {
        carId: params.id,
        status: { in: ['CONFIRMED', 'ACTIVE', 'PENDING'] },
      },
      select: {
        startDate: true,
        endDate: true,
        status: true,
      },
    })

    return NextResponse.json({
      blockedDates,
      bookings,
    })
  } catch (error) {
    console.error('Error fetching availability:', error)
    return NextResponse.json({ error: 'Error al obtener disponibilidad' }, { status: 500 })
  }
}

export async function POST(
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
    const { startDate, endDate, isBlocked } = body

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Fechas requeridas' },
        { status: 400 }
      )
    }

    const availability = await prisma.availability.create({
      data: {
        carId: params.id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isBlocked: isBlocked ?? false,
      },
    })

    return NextResponse.json({ availability }, { status: 201 })
  } catch (error) {
    console.error('Error creating availability:', error)
    return NextResponse.json({ error: 'Error al crear disponibilidad' }, { status: 500 })
  }
}
