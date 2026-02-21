import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { POINTS_TABLE } from '@/lib/points'
import { CarCategory } from '@prisma/client'
import { z } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const category = searchParams.get('category') as CarCategory | null
    const seats = searchParams.get('seats')
    const transmission = searchParams.get('transmission')
    const fuel = searchParams.get('fuel')

    const where: any = {
      isAvailable: true,
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' }
    }

    if (category) {
      where.category = category
    }

    if (seats) {
      where.seats = { gte: parseInt(seats) }
    }

    if (transmission) {
      where.transmission = transmission
    }

    if (fuel) {
      where.fuel = fuel
    }

    // Filter out cars with conflicting bookings
    if (startDate && endDate) {
      where.NOT = {
        bookings: {
          some: {
            status: { in: ['CONFIRMED', 'ACTIVE', 'PENDING'] },
            OR: [
              {
                startDate: { lte: new Date(endDate) },
                endDate: { gte: new Date(startDate) },
              },
            ],
          },
        },
      }
    }

    const cars = await prisma.car.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            dniVerified: true,
            createdAt: true,
          },
        },
        reviews: {
          select: {
            rating: true,
          },
        },
        _count: {
          select: {
            reviews: true,
            bookings: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const carsWithRating = cars.map((car) => ({
      ...car,
      avgRating:
        car.reviews.length > 0
          ? car.reviews.reduce((acc, r) => acc + r.rating, 0) / car.reviews.length
          : null,
    }))

    return NextResponse.json({ cars: carsWithRating })
  } catch (error) {
    console.error('Error fetching cars:', error)
    return NextResponse.json({ error: 'Error al obtener coches' }, { status: 500 })
  }
}

const createCarSchema = z.object({
  brand: z.string().min(1, 'Marca requerida'),
  model: z.string().min(1, 'Modelo requerido'),
  year: z.number().min(2000).max(new Date().getFullYear() + 1),
  category: z.enum(['MICRO', 'COMPACT', 'SEDAN', 'SUV', 'LUXURY', 'VAN']),
  seats: z.number().min(2).max(9),
  transmission: z.enum(['MANUAL', 'AUTOMATIC']),
  fuel: z.enum(['GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID']),
  description: z.string().optional(),
  photos: z.array(z.string()).min(4, 'Mínimo 4 fotos requeridas'),
  city: z.string().min(1, 'Ciudad requerida'),
  address: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  features: z.array(z.string()).optional().default([]),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Check if user already has an active car
    const existingCar = await prisma.car.findFirst({
      where: { userId: session.user.id, isAvailable: true },
    })

    if (existingCar) {
      return NextResponse.json(
        { error: 'Solo puedes publicar un coche a la vez' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const data = createCarSchema.parse(body)

    const car = await prisma.car.create({
      data: {
        ...data,
        userId: session.user.id,
        pointsPerDay: POINTS_TABLE[data.category as CarCategory],
      },
    })

    return NextResponse.json({ car }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }
    console.error('Error creating car:', error)
    return NextResponse.json({ error: 'Error al crear el coche' }, { status: 500 })
  }
}
