import { PrismaClient, CarCategory, BookingStatus, PointTransactionType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const POINTS_TABLE: Record<CarCategory, number> = {
  MICRO: 10,
  COMPACT: 15,
  SEDAN: 20,
  SUV: 25,
  LUXURY: 40,
  VAN: 30,
}

async function main() {
  console.log('🌱 Seeding database...')

  // Clean up
  await prisma.review.deleteMany()
  await prisma.pointTransaction.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.availability.deleteMany()
  await prisma.car.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  const hashedPassword = await bcrypt.hash('password123', 12)

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'carlos@example.com',
        name: 'Carlos García',
        password: hashedPassword,
        points: 150,
        dniVerified: true,
        phone: '+34 612 345 678',
        avatar: 'https://i.pravatar.cc/150?img=1',
      },
    }),
    prisma.user.create({
      data: {
        email: 'maria@example.com',
        name: 'María López',
        password: hashedPassword,
        points: 85,
        dniVerified: true,
        phone: '+34 623 456 789',
        avatar: 'https://i.pravatar.cc/150?img=2',
      },
    }),
    prisma.user.create({
      data: {
        email: 'antonio@example.com',
        name: 'Antonio Martínez',
        password: hashedPassword,
        points: 200,
        dniVerified: false,
        phone: '+34 634 567 890',
        avatar: 'https://i.pravatar.cc/150?img=3',
      },
    }),
    prisma.user.create({
      data: {
        email: 'laura@example.com',
        name: 'Laura Sánchez',
        password: hashedPassword,
        points: 50,
        dniVerified: true,
        phone: '+34 645 678 901',
        avatar: 'https://i.pravatar.cc/150?img=4',
      },
    }),
    prisma.user.create({
      data: {
        email: 'pablo@example.com',
        name: 'Pablo Fernández',
        password: hashedPassword,
        points: 320,
        dniVerified: true,
        phone: '+34 656 789 012',
        avatar: 'https://i.pravatar.cc/150?img=5',
      },
    }),
  ])

  console.log('✅ Users created')

  // Create cars
  const cars = await Promise.all([
    prisma.car.create({
      data: {
        userId: users[0].id,
        brand: 'Volkswagen',
        model: 'Golf',
        year: 2021,
        category: 'COMPACT',
        seats: 5,
        transmission: 'MANUAL',
        fuel: 'GASOLINE',
        description: 'Golf en perfecto estado, equipado con climatizador, bluetooth y cámara trasera. Ideal para moverse por la ciudad.',
        photos: [
          'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800',
          'https://images.unsplash.com/photo-1526726538690-5cbf956ae2fd?w=800',
          'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800',
          'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800',
        ],
        city: 'Madrid',
        address: 'Calle Gran Vía, Madrid',
        latitude: 40.4168,
        longitude: -3.7038,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.COMPACT,
        features: ['Climatizador', 'Bluetooth', 'Cámara trasera', 'GPS'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[1].id,
        brand: 'Toyota',
        model: 'RAV4',
        year: 2022,
        category: 'SUV',
        seats: 5,
        transmission: 'AUTOMATIC',
        fuel: 'HYBRID',
        description: 'SUV híbrido espacioso y muy cómodo. Perfecto para viajes largos con familia o amigos.',
        photos: [
          'https://images.unsplash.com/photo-1605559424843-9073c6e102e0?w=800',
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
          'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
          'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
        ],
        city: 'Barcelona',
        address: 'Passeig de Gràcia, Barcelona',
        latitude: 41.3851,
        longitude: 2.1734,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.SUV,
        features: ['Híbrido', 'Automático', 'Techo panorámico', 'Asientos calefactados'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[2].id,
        brand: 'BMW',
        model: '320d',
        year: 2020,
        category: 'SEDAN',
        seats: 5,
        transmission: 'AUTOMATIC',
        fuel: 'DIESEL',
        description: 'BMW Serie 3 con todos los extras. Experiencia de conducción premium garantizada.',
        photos: [
          'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
          'https://images.unsplash.com/photo-1520031441872-265e4ff70366?w=800',
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
          'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800',
        ],
        city: 'Valencia',
        address: 'Avenida del Puerto, Valencia',
        latitude: 39.4699,
        longitude: -0.3763,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.SEDAN,
        features: ['Cuero', 'Head-up Display', 'Asistente de carril', 'Apple CarPlay'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[3].id,
        brand: 'Seat',
        model: 'Ibiza',
        year: 2023,
        category: 'MICRO',
        seats: 5,
        transmission: 'MANUAL',
        fuel: 'GASOLINE',
        description: 'Seat Ibiza nuevo, perfecto para la ciudad. Bajo consumo y fácil aparcamiento.',
        photos: [
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
          'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800',
          'https://images.unsplash.com/photo-1546614042-7df3c24c9e5d?w=800',
          'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800',
        ],
        city: 'Sevilla',
        address: 'Avenida de la Constitución, Sevilla',
        latitude: 37.3891,
        longitude: -5.9845,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.MICRO,
        features: ['Bluetooth', 'USB', 'Control de velocidad'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[4].id,
        brand: 'Mercedes',
        model: 'Clase E',
        year: 2021,
        category: 'LUXURY',
        seats: 5,
        transmission: 'AUTOMATIC',
        fuel: 'DIESEL',
        description: 'Mercedes Clase E de lujo. Máximo confort para tus viajes de negocios o vacaciones.',
        photos: [
          'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
          'https://images.unsplash.com/photo-1616455579100-2ceaa4eb6d37?w=800',
          'https://images.unsplash.com/photo-1611016186353-9af58c69a533?w=800',
          'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800',
        ],
        city: 'Bilbao',
        address: 'Gran Vía Don Diego López de Haro, Bilbao',
        latitude: 43.2630,
        longitude: -2.9350,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.LUXURY,
        features: ['Cuero Nappa', 'Masaje', 'Burmester Audio', 'MBUX', 'Techo panorámico'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[0].id,
        brand: 'Ford',
        model: 'Transit',
        year: 2020,
        category: 'VAN',
        seats: 9,
        transmission: 'MANUAL',
        fuel: 'DIESEL',
        description: 'Ford Transit minibús de 9 plazas. Ideal para grupos grandes o mudanzas.',
        photos: [
          'https://images.unsplash.com/photo-1566139884-5db44c7e4a7e?w=800',
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
          'https://images.unsplash.com/photo-1567706913065-fcb5af7c1f88?w=800',
          'https://images.unsplash.com/photo-1567706913065-fcb5af7c1f88?w=800',
        ],
        city: 'Madrid',
        address: 'Calle Alcalá, Madrid',
        latitude: 40.4200,
        longitude: -3.6900,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.VAN,
        features: ['9 plazas', 'Climatizador', 'Radio Bluetooth'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[1].id,
        brand: 'Renault',
        model: 'Zoe',
        year: 2022,
        category: 'COMPACT',
        seats: 5,
        transmission: 'AUTOMATIC',
        fuel: 'ELECTRIC',
        description: '100% eléctrico. Zero emisiones para una conducción sostenible. Autonomía 395km.',
        photos: [
          'https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=800',
          'https://images.unsplash.com/photo-1619767886558-efdc259b6e09?w=800',
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800',
          'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800',
        ],
        city: 'Barcelona',
        address: 'Diagonal, Barcelona',
        latitude: 41.3960,
        longitude: 2.1560,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.COMPACT,
        features: ['Eléctrico', 'Carga rápida', 'App conectada', 'Autopilot básico'],
      },
    }),
    prisma.car.create({
      data: {
        userId: users[2].id,
        brand: 'Kia',
        model: 'Sportage',
        year: 2023,
        category: 'SUV',
        seats: 5,
        transmission: 'AUTOMATIC',
        fuel: 'HYBRID',
        description: 'Kia Sportage híbrido 2023. Tecnología punta con el diseño más moderno.',
        photos: [
          'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800',
          'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800',
          'https://images.unsplash.com/photo-1617654112368-307921291f42?w=800',
          'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
        ],
        city: 'Valencia',
        address: 'Calle Colón, Valencia',
        latitude: 39.4800,
        longitude: -0.3600,
        isAvailable: true,
        pointsPerDay: POINTS_TABLE.SUV,
        features: ['Híbrido', 'Cámara 360°', 'Asistente de aparcamiento', 'CarPlay/Android Auto'],
      },
    }),
  ])

  console.log('✅ Cars created')

  // Create some bookings
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 2)
  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)

  const pastStart = new Date()
  pastStart.setDate(pastStart.getDate() - 10)
  const pastEnd = new Date()
  pastEnd.setDate(pastEnd.getDate() - 7)

  const booking1 = await prisma.booking.create({
    data: {
      requesterId: users[1].id,
      carId: cars[0].id,
      startDate: pastStart,
      endDate: pastEnd,
      totalDays: 3,
      pointsUsed: 45,
      status: 'COMPLETED',
      message: 'Hola! Me gustaría usar tu coche para un viaje a Toledo.',
    },
  })

  const booking2 = await prisma.booking.create({
    data: {
      requesterId: users[2].id,
      carId: cars[1].id,
      startDate: tomorrow,
      endDate: nextWeek,
      totalDays: 5,
      pointsUsed: 125,
      status: 'CONFIRMED',
      message: 'Necesito el coche para un viaje familiar a la Costa Brava.',
    },
  })

  console.log('✅ Bookings created')

  // Create point transactions
  await Promise.all([
    prisma.pointTransaction.create({
      data: {
        userId: users[0].id,
        amount: 100,
        type: 'PURCHASED',
        description: 'Compra de 100 puntos',
        stripePaymentId: 'pi_test_123',
      },
    }),
    prisma.pointTransaction.create({
      data: {
        userId: users[0].id,
        amount: 45,
        type: 'EARNED',
        bookingId: booking1.id,
        description: 'Puntos ganados por reserva completada',
      },
    }),
    prisma.pointTransaction.create({
      data: {
        userId: users[1].id,
        amount: -45,
        type: 'SPENT',
        bookingId: booking1.id,
        description: 'Puntos usados en reserva',
      },
    }),
    prisma.pointTransaction.create({
      data: {
        userId: users[2].id,
        amount: -125,
        type: 'SPENT',
        bookingId: booking2.id,
        description: 'Puntos usados en reserva',
      },
    }),
  ])

  console.log('✅ Point transactions created')

  // Create reviews
  await prisma.review.create({
    data: {
      bookingId: booking1.id,
      reviewerId: users[1].id,
      reviewedId: users[0].id,
      carId: cars[0].id,
      rating: 5,
      comment: 'Carlos es un anfitrión excelente. El coche estaba impecable y en perfectas condiciones. 100% recomendable.',
    },
  })

  await prisma.review.create({
    data: {
      bookingId: booking1.id,
      reviewerId: users[0].id,
      reviewedId: users[1].id,
      carId: cars[0].id,
      rating: 5,
      comment: 'María es una conductora muy responsable. Devolvió el coche en perfecto estado. Repetiría sin dudarlo.',
    },
  })

  console.log('✅ Reviews created')
  console.log('✅ Database seeded successfully!')
  console.log('\n📧 Test accounts:')
  console.log('   Email: carlos@example.com | Password: password123')
  console.log('   Email: maria@example.com  | Password: password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
