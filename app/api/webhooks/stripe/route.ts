import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-01-28.clover',
})

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    const userId = session.metadata?.userId
    const points = parseInt(session.metadata?.points || '0')

    if (!userId || !points) {
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
    }

    try {
      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: { points: { increment: points } },
        })

        await tx.pointTransaction.create({
          data: {
            userId,
            amount: points,
            type: 'PURCHASED',
            stripePaymentId: session.payment_intent as string,
            description: `Compra de ${points} puntos - ${(session.amount_total! / 100).toFixed(2)}€`,
          },
        })
      })

      console.log(`✅ Points credited: ${points} to user ${userId}`)
    } catch (error) {
      console.error('Error processing payment:', error)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
