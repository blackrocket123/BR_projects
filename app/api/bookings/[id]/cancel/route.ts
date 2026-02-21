import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CANCEL_PENALTY_POINTS } from '@/lib/points'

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
        requester: { select: { id: true } },
      },
    })

    if (!booking) {
      return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 })
    }

    const isOwner = booking.car.userId === session.user.id
    const isRequester = booking.requesterId === session.user.id

    if (!isOwner && !isRequester) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
      return NextResponse.json(
        { error: 'No se puede cancelar esta reserva' },
        { status: 400 }
      )
    }

    const now = new Date()
    const isLate = booking.startDate.getTime() - now.getTime() < 48 * 60 * 60 * 1000

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: params.id },
        data: { status: 'CANCELLED' },
      })

      if (booking.status === 'CONFIRMED') {
        if (isRequester && !isLate) {
          // Refund points to requester if cancelled early enough
          await tx.user.update({
            where: { id: booking.requesterId },
            data: { points: { increment: booking.pointsUsed } },
          })

          await tx.pointTransaction.create({
            data: {
              userId: booking.requesterId,
              amount: booking.pointsUsed,
              type: 'REFUNDED',
              bookingId: params.id,
              description: 'Reembolso por cancelación anticipada',
            },
          })
        } else if (isRequester && isLate) {
          // No refund for late cancellation by requester - points already deducted
        } else if (isOwner && isLate) {
          // Penalty for owner cancelling < 48h
          await tx.user.update({
            where: { id: booking.car.userId },
            data: { points: { decrement: CANCEL_PENALTY_POINTS } },
          })

          // Refund points to requester
          await tx.user.update({
            where: { id: booking.requesterId },
            data: { points: { increment: booking.pointsUsed } },
          })

          await tx.pointTransaction.create({
            data: {
              userId: booking.car.userId,
              amount: -CANCEL_PENALTY_POINTS,
              type: 'SPENT',
              bookingId: params.id,
              description: 'Penalización por cancelación tardía como propietario',
            },
          })

          await tx.pointTransaction.create({
            data: {
              userId: booking.requesterId,
              amount: booking.pointsUsed,
              type: 'REFUNDED',
              bookingId: params.id,
              description: 'Reembolso por cancelación del propietario',
            },
          })
        } else if (isOwner && !isLate) {
          // Owner cancels early - refund requester, no penalty
          await tx.user.update({
            where: { id: booking.requesterId },
            data: { points: { increment: booking.pointsUsed } },
          })

          await tx.pointTransaction.create({
            data: {
              userId: booking.requesterId,
              amount: booking.pointsUsed,
              type: 'REFUNDED',
              bookingId: params.id,
              description: 'Reembolso por cancelación del propietario',
            },
          })
        }
      }
    })

    return NextResponse.json({ message: 'Reserva cancelada correctamente' })
  } catch (error) {
    console.error('Error cancelling booking:', error)
    return NextResponse.json({ error: 'Error al cancelar la reserva' }, { status: 500 })
  }
}
