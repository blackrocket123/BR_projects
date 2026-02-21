import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        car: true,
        requester: { select: { id: true, points: true } },
      },
    })

    if (!booking) {
      return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 })
    }

    // Only the owner can confirm
    if (booking.car.userId !== session.user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    if (booking.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Solo se pueden confirmar reservas pendientes' },
        { status: 400 }
      )
    }

    // Check requester still has enough points
    if (booking.requester.points < booking.pointsUsed) {
      return NextResponse.json(
        { error: 'El solicitante no tiene suficientes puntos' },
        { status: 400 }
      )
    }

    // Confirm booking and deduct points from requester
    const result = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: { id: params.id },
        data: { status: 'CONFIRMED' },
      })

      // Deduct points from requester
      await tx.user.update({
        where: { id: booking.requesterId },
        data: { points: { decrement: booking.pointsUsed } },
      })

      // Create point transaction
      await tx.pointTransaction.create({
        data: {
          userId: booking.requesterId,
          amount: -booking.pointsUsed,
          type: 'SPENT',
          bookingId: params.id,
          description: `Reserva confirmada: ${booking.car.brand} ${booking.car.model}`,
        },
      })

      return updatedBooking
    })

    return NextResponse.json({ booking: result })
  } catch (error) {
    console.error('Error confirming booking:', error)
    return NextResponse.json({ error: 'Error al confirmar la reserva' }, { status: 500 })
  }
}
