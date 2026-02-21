import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Car, Coins, MapPin, Shield, Star, Users, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/shared/Navbar'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { prisma } from '@/lib/prisma'
import { CarCategory } from '@prisma/client'

export const metadata: Metadata = {
  title: 'SwapDrive — Trueque de coches entre particulares en España',
}

const STEPS = [
  {
    icon: '🚗',
    title: 'Publica tu coche',
    desc: 'Sube fotos, marca tu disponibilidad y activa tu coche en minutos.',
    color: 'from-blue-500 to-blue-700',
  },
  {
    icon: '⭐',
    title: 'Gana puntos',
    desc: 'Cada día que alguien usa tu coche, acumulas puntos según la categoría.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    icon: '✈️',
    title: 'Viaja por España',
    desc: 'Usa tus puntos para reservar coches en cualquier ciudad española.',
    color: 'from-green-500 to-emerald-600',
  },
]

const CITIES = [
  { name: 'Madrid', emoji: '🏛️', count: 45 },
  { name: 'Barcelona', emoji: '🌊', count: 38 },
  { name: 'Valencia', emoji: '🌞', count: 22 },
  { name: 'Sevilla', emoji: '💃', count: 18 },
  { name: 'Bilbao', emoji: '🌿', count: 12 },
  { name: 'Málaga', emoji: '🏖️', count: 15 },
]

const FEATURES = [
  { icon: Shield, title: 'Verificación de identidad', desc: 'Todos los usuarios verifican su DNI para mayor seguridad.' },
  { icon: Star, title: 'Sistema de valoraciones', desc: 'Reviews reales de cada reserva completada. Confianza garantizada.' },
  { icon: Zap, title: 'Reserva en minutos', desc: 'Solicita, confirma y ¡listo! Sin burocracia ni papeleo.' },
  { icon: Users, title: 'Comunidad activa', desc: 'Miles de conductores responsables en toda España.' },
]

async function getStats() {
  try {
    const [carsCount, usersCount] = await Promise.all([
      prisma.car.count({ where: { isAvailable: true } }),
      prisma.user.count(),
    ])
    return { cars: carsCount || 1200, users: usersCount || 8500, cities: 50 }
  } catch {
    return { cars: 1200, users: 8500, cities: 50 }
  }
}

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#1B3A6B] via-[#1e4a8a] to-[#2d5a9e] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`, backgroundSize: '40px 40px' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span>{stats.cars}+ coches disponibles ahora</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Trueque de coches{' '}
                <span className="text-[#F97316]">entre particulares</span>
              </h1>
              <p className="text-blue-100 text-lg md:text-xl mb-8 leading-relaxed max-w-lg">
                Publica tu coche, gana puntos y úsalos para reservar coches en cualquier ciudad de España. Sin dinero, sin complicaciones.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/publish">
                  <Button size="xl" variant="orange" className="w-full sm:w-auto">
                    Publicar mi coche <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
                <Link href="/search">
                  <Button size="xl" variant="outline" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 bg-transparent">
                    Buscar coche
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/10">
                <div>
                  <div className="text-2xl font-bold">{stats.cars.toLocaleString()}+</div>
                  <div className="text-blue-300 text-xs">Coches activos</div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div>
                  <div className="text-2xl font-bold">{stats.cities}+</div>
                  <div className="text-blue-300 text-xs">Ciudades</div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div>
                  <div className="text-2xl font-bold">{stats.users.toLocaleString()}+</div>
                  <div className="text-blue-300 text-xs">Usuarios</div>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { emoji: '🚗', cat: 'COMPACT' as CarCategory, pts: 15, city: 'Madrid' },
                  { emoji: '🚙', cat: 'SUV' as CarCategory, pts: 25, city: 'Barcelona' },
                  { emoji: '🏎️', cat: 'LUXURY' as CarCategory, pts: 40, city: 'Sevilla' },
                  { emoji: '🚐', cat: 'VAN' as CarCategory, pts: 30, city: 'Valencia' },
                ].map((item, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <div className="text-4xl mb-2">{item.emoji}</div>
                    <CategoryBadge category={item.cat} className="mb-2" />
                    <div className="text-sm font-semibold text-amber-300">{item.pts} pts/día</div>
                    <div className="flex items-center gap-1 text-xs text-blue-200 mt-1">
                      <MapPin size={10} />{item.city}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-white rounded-2xl p-3 shadow-xl flex items-center gap-3 max-w-xs mx-auto">
                <Coins className="text-amber-500" size={24} />
                <div>
                  <div className="text-sm font-bold text-gray-900">+25 puntos ganados hoy</div>
                  <div className="text-xs text-gray-500">Tu Golf en Madrid está reservado</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20L0 60Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">¿Cómo funciona SwapDrive?</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">Un sistema de economía de puntos simple y justo. Sin pagos complicados.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <div key={i} className="relative bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-3xl mb-4`}>
                {step.icon}
              </div>
              <div className="absolute -top-3 -right-3 w-8 h-8 bg-[#1B3A6B] text-white rounded-full flex items-center justify-center text-sm font-bold">
                {i + 1}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-gray-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-8 border border-amber-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Tabla de puntos por categoría</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {([['MICRO',10],['COMPACT',15],['SEDAN',20],['SUV',25],['VAN',30],['LUXURY',40]] as [CarCategory,number][]).map(([cat,pts]) => (
              <div key={cat} className="bg-white rounded-xl p-3 text-center shadow-sm">
                <CategoryBadge category={cat} size="sm" className="mb-2 justify-center" />
                <div className="text-xl font-bold text-amber-600">{pts}</div>
                <div className="text-xs text-gray-400">pts/día</div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-4">
            ¿Quieres reservar categorías superiores?{' '}
            <Link href="/buy-points" className="text-[#F97316] font-medium hover:underline">Compra puntos extra →</Link>
          </p>
        </div>
      </section>

      {/* Cities */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Disponible en toda España</h2>
            <p className="text-gray-500">Coches en las principales ciudades y creciendo cada día</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CITIES.map((city) => (
              <Link key={city.name} href={`/search?city=${city.name}`}
                className="group bg-white rounded-2xl p-4 text-center border border-gray-100 shadow-sm hover:shadow-md hover:border-[#1B3A6B]/20 transition-all">
                <div className="text-3xl mb-2">{city.emoji}</div>
                <div className="font-semibold text-gray-900 group-hover:text-[#1B3A6B] transition-colors">{city.name}</div>
                <div className="text-xs text-gray-400 mt-1">{city.count}+ coches</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Por qué elegir SwapDrive</h2>
          <p className="text-gray-500 text-lg">Diseñado para la confianza y la comunidad</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="text-center p-6">
              <div className="w-14 h-14 bg-[#1B3A6B]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Icon size={24} className="text-[#1B3A6B]" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#1B3A6B] py-16 px-4">
        <div className="max-w-3xl mx-auto text-center text-white">
          <div className="text-5xl mb-6">🚗</div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Listo para empezar?</h2>
          <p className="text-blue-200 text-lg mb-8">Únete a miles de conductores que ya están viajando por España gratis</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register">
              <Button size="xl" variant="orange">Crear cuenta gratis <ArrowRight size={18} className="ml-2" /></Button>
            </Link>
            <Link href="/search">
              <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                Ver coches disponibles
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#1B3A6B] rounded-lg flex items-center justify-center">
                <Car size={16} className="text-white" />
              </div>
              <span className="font-bold text-white">SwapDrive</span>
              <span className="text-gray-600 mx-2">•</span>
              <span className="text-sm">Trueque de coches en España</span>
            </div>
            <div className="flex gap-6 text-sm">
              <Link href="/terms" className="hover:text-white transition-colors">Términos</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacidad</Link>
              <Link href="/help" className="hover:text-white transition-colors">Ayuda</Link>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-800 text-center text-xs text-gray-600">
            © 2024 SwapDrive. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  )
}
