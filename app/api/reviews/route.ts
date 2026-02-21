import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { addDays } from 'date-fns'

const reviewSchema = z.object({
  bookingId: z.string(),
  reviewedId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const carId = searchParams.get('carId')
    const userId = searchParams.get('userId')

    const where: any = {}
    if (carId) where.carId = carId
    if (userId) where.reviewedId = userId

    const reviews = await prisma.review.findMany({
      where,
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
    })

    return NextResponse.json({ reviews })
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json({ error: 'Error al obtener reviews' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { bookingId, reviewedId, rating, comment } = reviewSchema.parse(body)

    // Verify booking exists and is completed
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { car: true },
    })

    if (!booking) {
      return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 })
    }

    if (booking.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Solo puedes dejar reviews de reservas completadas' },
        { status: 400 }
      )
    }

    // Check reviewer is part of the booking
    const isRequester = booking.requesterId === session.user.id
    const isOwner = booking.car.userId === session.user.id

    if (!isRequester && !isOwner) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Check review window (7 days after completion)
    const reviewDeadline = addDays(booking.endDate, 7)
    if (new Date() > reviewDeadline) {
      return NextResponse.json(
        { error: 'El plazo para dejar review ha expirado (7 días)' },
        { status: 400 }
      )
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findUnique({
      where: {
        bookingId_reviewerId: {
          bookingId,
          reviewerId: session.user.id,
        },
      },
    })

    if (existingReview) {
      return NextResponse.json(
        { error: 'Ya has dejado una review para esta reserva' },
        { status: 409 }
      )
    }

    const review = await prisma.review.create({
      data: {
        bookingId,
        reviewerId: session.user.id,
        reviewedId,
        carId: booking.carId,
        rating,
        comment: comment || null,
      },
    })

    return NextResponse.json({ review }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }
    console.error('Error creating review:', error)
    return NextResponse.json({ error: 'Error al crear la review' }, { status: 500 })
  }
}
