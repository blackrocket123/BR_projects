'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Calendar, Car, ChevronLeft, Fuel, MapPin, Shield, Star,
  Users, Settings, CheckCircle2, Loader2, X
} from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { PointsBadge } from '@/components/shared/PointsBadge'
import { ReviewStars } from '@/components/shared/ReviewStars'
import { PointsCalculator } from '@/components/shared/PointsCalculator'
import { MapView } from '@/components/maps/MapView'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, calculateDays } from '@/lib/utils'
import { differenceInDays } from 'date-fns'
import toast from 'react-hot-toast'

const fuelLabels: Record<string, string> = {
  GASOLINE: 'Gasolina', DIESEL: 'Diésel', ELECTRIC: 'Eléctrico', HYBRID: 'Híbrido',
}
const transmissionLabels: Record<string, string> = {
  MANUAL: 'Manual', AUTOMATIC: 'Automático',
}

export default function CarDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [car, setCar] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activePhoto, setActivePhoto] = useState(0)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [message, setMessage] = useState('')
  const [userPoints, setUserPoints] = useState<number | undefined>()

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const res = await fetch(`/api/cars/${params.id}`)
        const data = await res.json()
        setCar(data.car)
      } catch (error) {
        console.error('Error fetching car:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCar()
  }, [params.id])

  useEffect(() => {
    if (session) {
      fetch('/api/users/me/points')
        .then((r) => r.json())
        .then((d) => setUserPoints(d.balance))
    }
  }, [session])

  const handleBooking = async () => {
    if (!session) {
      router.push('/auth/login')
      return
    }

    if (!startDate || !endDate) {
      toast.error('Selecciona las fechas de la reserva')
      return
    }

    setBookingLoading(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: car.id,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          message,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Error al solicitar la reserva')
        return
      }

      toast.success('¡Solicitud de reserva enviada! El propietario tiene 24h para responder.')
      setShowBookingModal(false)
      router.push('/dashboard?tab=bookings')
    } catch {
      toast.error('Error al solicitar la reserva')
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-80 bg-gray-200 rounded-2xl" />
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    )
  }

  if (!car) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-4">🚗</div>
          <h2 className="text-xl font-bold text-gray-900">Coche no encontrado</h2>
          <Link href="/search">
            <Button className="mt-4">Buscar coches</Button>
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = session?.user?.id === car.user.id
  const totalDays = startDate && endDate ? Math.max(1, differenceInDays(endDate, startDate)) : 0
  const totalPoints = totalDays * car.pointsPerDay

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userPoints={userPoints} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Back */}
        <Link href="/search" className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-4 text-sm">
          <ChevronLeft size={16} />
          Volver a resultados
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photo gallery */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="relative h-80">
                {car.photos[activePhoto] && (
                  <Image
                    src={car.photos[activePhoto]}
                    alt={`${car.brand} ${car.model}`}
                    fill
                    className="object-cover"
                    priority
                  />
                )}
              </div>
              {car.photos.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {car.photos.map((photo: string, i: number) => (
                    <button
                      key={i}
                      onClick={() => setActivePhoto(i)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${
                        i === activePhoto ? 'border-[#1B3A6B]' : 'border-transparent'
                      }`}
                    >
                      <Image src={photo} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Car info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CategoryBadge category={car.category} />
                    {car.user.dniVerified && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 size={11} /> DNI Verificado
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {car.brand} {car.model} ({car.year})
                  </h1>
                  <div className="flex items-center gap-1 text-gray-500 mt-1">
                    <MapPin size={14} className="text-[#F97316]" />
                    <span className="text-sm">{car.city}</span>
                  </div>
                </div>
                <PointsBadge points={car.pointsPerDay} size="lg" showLabel />
              </div>

              {/* Specs grid */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-100 mb-4">
                <div className="flex flex-col items-center gap-1">
                  <Users size={20} className="text-[#1B3A6B]" />
                  <span className="text-sm font-medium">{car.seats} plazas</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Settings size={20} className="text-[#1B3A6B]" />
                  <span className="text-sm font-medium">{transmissionLabels[car.transmission]}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Fuel size={20} className="text-[#1B3A6B]" />
                  <span className="text-sm font-medium">{fuelLabels[car.fuel]}</span>
                </div>
              </div>

              {/* Description */}
              {car.description && (
                <p className="text-gray-600 leading-relaxed mb-4">{car.description}</p>
              )}

              {/* Features */}
              {car.features?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Equipamiento</h3>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map((feature: string) => (
                      <span key={feature} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Map */}
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-[#F97316]" />
                Ubicación aproximada
              </h3>
              <p className="text-xs text-gray-400 mb-3">
                La ubicación exacta se comparte al confirmar la reserva
              </p>
              <MapView
                singleCar={{
                  lat: car.latitude,
                  lng: car.longitude,
                  brand: car.brand,
                  model: car.model,
                }}
                center={[car.longitude, car.latitude]}
                zoom={13}
                height="250px"
              />
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">
                  Valoraciones ({car._count?.reviews || car.reviews?.length || 0})
                </h3>
                {car.avgRating && (
                  <div className="flex items-center gap-1">
                    <ReviewStars rating={Math.round(car.avgRating)} size={16} />
                    <span className="font-semibold">{car.avgRating.toFixed(1)}</span>
                  </div>
                )}
              </div>

              {car.reviews?.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Star size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Sin valoraciones todavía</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {car.reviews?.map((review: any) => (
                    <div key={review.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                        {review.reviewer.avatar ? (
                          <Image src={review.reviewer.avatar} alt="" width={32} height={32} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-medium text-gray-600">
                            {review.reviewer.name?.[0]}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{review.reviewer.name}</span>
                          <ReviewStars rating={review.rating} size={12} />
                        </div>
                        <p className="text-sm text-gray-600">{review.comment}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column - Booking widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Owner card */}
              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3">Propietario</h3>
                <Link href={`/profile/${car.user.id}`} className="flex items-center gap-3 hover:opacity-80">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                    {car.user.avatar ? (
                      <Image src={car.user.avatar} alt={car.user.name} width={48} height={48} className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1B3A6B] text-white font-bold">
                        {car.user.name?.[0]}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{car.user.name}</div>
                    <div className="text-xs text-gray-400">
                      Miembro desde {formatDate(car.user.createdAt)}
                    </div>
                    {car.user.dniVerified && (
                      <div className="flex items-center gap-1 text-green-600 text-xs mt-0.5">
                        <Shield size={11} />
                        DNI Verificado
                      </div>
                    )}
                  </div>
                </Link>
              </div>

              {/* Booking widget */}
              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-2xl font-bold text-[#1B3A6B]">{car.pointsPerDay}</span>
                    <span className="text-gray-400 text-sm"> pts/día</span>
                  </div>
                  <CategoryBadge category={car.category} size="sm" />
                </div>

                {!isOwner && car.isAvailable ? (
                  <>
                    <div className="space-y-2 mb-4">
                      <div>
                        <label className="text-xs font-medium text-gray-700 block mb-1">Fecha de inicio</label>
                        <input
                          type="date"
                          value={startDate ? startDate.toISOString().split('T')[0] : ''}
                          onChange={(e) => setStartDate(e.target.value ? new Date(e.target.value) : null)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-700 block mb-1">Fecha de fin</label>
                        <input
                          type="date"
                          value={endDate ? endDate.toISOString().split('T')[0] : ''}
                          onChange={(e) => setEndDate(e.target.value ? new Date(e.target.value) : null)}
                          min={startDate ? startDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                          className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                        />
                      </div>
                    </div>

                    <PointsCalculator
                      startDate={startDate}
                      endDate={endDate}
                      category={car.category}
                      pointsPerDay={car.pointsPerDay}
                      userPoints={userPoints}
                    />

                    <Button
                      className="w-full mt-4"
                      size="lg"
                      onClick={() => {
                        if (!session) {
                          router.push('/auth/login')
                          return
                        }
                        if (!startDate || !endDate) {
                          toast.error('Selecciona las fechas')
                          return
                        }
                        setShowBookingModal(true)
                      }}
                      disabled={!car.isAvailable}
                    >
                      Solicitar reserva
                    </Button>

                    <p className="text-xs text-gray-400 text-center mt-2">
                      El propietario tiene 24h para responder
                    </p>
                  </>
                ) : isOwner ? (
                  <div className="bg-blue-50 rounded-xl p-3 text-center text-sm text-blue-700">
                    Este es tu coche. Gestiónalo en tu{' '}
                    <Link href="/dashboard?tab=car" className="font-medium underline">panel</Link>
                  </div>
                ) : (
                  <div className="bg-red-50 rounded-xl p-3 text-center text-sm text-red-700">
                    Este coche no está disponible actualmente
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Confirmar solicitud</h2>
              <button onClick={() => setShowBookingModal(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Coche</span>
                <span className="font-medium">{car.brand} {car.model}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Fechas</span>
                <span className="font-medium">
                  {startDate && formatDate(startDate)} → {endDate && formatDate(endDate)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Días</span>
                <span className="font-medium">{totalDays}</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-3">
                <span className="font-semibold">Total puntos</span>
                <span className="font-bold text-amber-600">{totalPoints} pts</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Mensaje para el propietario (opcional)
              </label>
              <Textarea
                placeholder="Cuéntale el propósito del viaje, número de personas, etc."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowBookingModal(false)}>
                Cancelar
              </Button>
              <Button
                className="flex-1"
                onClick={handleBooking}
                disabled={bookingLoading}
              >
                {bookingLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  'Enviar solicitud'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
