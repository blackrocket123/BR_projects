import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Stripe from 'stripe'
import { POINTS_PRICE_EUR } from '@/lib/points'
import { z } from 'zod'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-01-28.clover',
})

const purchaseSchema = z.object({
  points: z.number().min(10).max(10000),
  successUrl: z.string().url(),
  cancelUrl: z.string().url(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { points, successUrl, cancelUrl } = purchaseSchema.parse(body)

    const priceInCents = Math.round(points * POINTS_PRICE_EUR * 100)

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        userId: session.user.id,
        points: points.toString(),
      },
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `${points} Puntos SwapDrive`,
              description: `Paquete de ${points} puntos para reservar coches en SwapDrive`,
              images: [],
            },
            unit_amount: priceInCents,
          },
          quantity: 1,
        },
      ],
      customer_email: session.user.email || undefined,
      locale: 'es',
    })

    return NextResponse.json({ url: stripeSession.url, sessionId: stripeSession.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }
    console.error('Error creating Stripe session:', error)
    return NextResponse.json({ error: 'Error al iniciar el pago' }, { status: 500 })
  }
}
