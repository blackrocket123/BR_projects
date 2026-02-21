'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Car, Coins, Calendar, Star, CheckCircle2, XCircle,
  Clock, AlertCircle, Plus, Edit, ToggleLeft, ToggleRight,
  ArrowUpRight, ArrowDownRight, Loader2, ShieldCheck
} from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { PointsBadge, PointsBalance } from '@/components/shared/PointsBadge'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { ReviewStars, InteractiveStars } from '@/components/shared/ReviewStars'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, formatPoints } from '@/lib/utils'
import { BookingStatus } from '@prisma/client'
import toast from 'react-hot-toast'

const TAB_CONFIG = [
  { id: 'points', label: 'Mis Puntos', icon: Coins },
  { id: 'car', label: 'Mi Coche', icon: Car },
  { id: 'bookings', label: 'Mis Reservas', icon: Calendar },
  { id: 'requests', label: 'Solicitudes', icon: AlertCircle },
  { id: 'reviews', label: 'Reviews', icon: Star },
]

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; icon: any }> = {
  PENDING: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  CONFIRMED: { label: 'Confirmada', color: 'bg-blue-100 text-blue-800', icon: CheckCircle2 },
  ACTIVE: { label: 'Activa', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  COMPLETED: { label: 'Completada', color: 'bg-gray-100 text-gray-700', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelada', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'points')

  const [pointsData, setPointsData] = useState<any>(null)
  const [myCar, setMyCar] = useState<any>(null)
  const [bookings, setBookings] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Review modal
  const [reviewModal, setReviewModal] = useState<{ bookingId: string; reviewedId: string; carId: string } | null>(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/dashboard')
    }
  }, [status, router])

  useEffect(() => {
    if (!session) return
    loadData()
  }, [session])

  const loadData = async () => {
    setLoading(true)
    try {
      const [pointsRes, carsRes, bookingsRes, requestsRes] = await Promise.all([
        fetch('/api/users/me/points'),
        fetch('/api/cars?userId=' + session?.user?.id),
        fetch('/api/bookings?role=requester'),
        fetch('/api/bookings?role=owner'),
      ])

      const [pointsData, , bookingsData, requestsData] = await Promise.all([
        pointsRes.json(),
        carsRes.json(),
        bookingsRes.json(),
        requestsRes.json(),
      ])

      setPointsData(pointsData)
      setBookings(bookingsData.bookings || [])
      setRequests(requestsData.bookings || [])

      // Get user's car
      const myCarsRes = await fetch('/api/cars?userId=' + session?.user?.id)
      // For now we get user car via a different approach
    } catch (err) {
      console.error('Error loading dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadMyCar = async () => {
    try {
      const res = await fetch('/api/cars')
      const data = await res.json()
      const mine = data.cars?.find((c: any) => c.userId === session?.user?.id)
      setMyCar(mine || null)
    } catch {}
  }

  useEffect(() => {
    if (session && activeTab === 'car') loadMyCar()
  }, [session, activeTab])

  const handleBookingAction = async (bookingId: string, action: 'confirm' | 'reject' | 'cancel') => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/${action}`, { method: 'PUT' })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Error al procesar la acción')
        return
      }
      toast.success(
        action === 'confirm' ? 'Reserva confirmada' :
        action === 'reject' ? 'Reserva rechazada' : 'Reserva cancelada'
      )
      loadData()
    } catch {
      toast.error('Error al procesar la acción')
    }
  }

  const handleToggleCar = async () => {
    if (!myCar) return
    try {
      const res = await fetch(`/api/cars/${myCar.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !myCar.isAvailable }),
      })
      if (res.ok) {
        setMyCar({ ...myCar, isAvailable: !myCar.isAvailable })
        toast.success(myCar.isAvailable ? 'Coche desactivado' : 'Coche activado')
      }
    } catch {
      toast.error('Error al actualizar el coche')
    }
  }

  const submitReview = async () => {
    if (!reviewModal || reviewRating === 0) {
      toast.error('Selecciona una valoración')
      return
    }
    setReviewLoading(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: reviewModal.bookingId,
          reviewedId: reviewModal.reviewedId,
          rating: reviewRating,
          comment: reviewComment,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Error al enviar la review')
        return
      }
      toast.success('¡Review enviada!')
      setReviewModal(null)
      setReviewRating(0)
      setReviewComment('')
      loadData()
    } catch {
      toast.error('Error al enviar la review')
    } finally {
      setReviewLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="animate-spin text-[#1B3A6B]" size={32} />
        </div>
      </div>
    )
  }

  const completedBookingsNeedingReview = bookings.filter(
    (b) => b.status === 'COMPLETED' && !b.reviews?.some((r: any) => r.reviewerId === session?.user?.id)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userPoints={pointsData?.balance} />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-full bg-[#1B3A6B] flex items-center justify-center text-white text-xl font-bold overflow-hidden">
            {session?.user?.image ? (
              <Image src={session.user.image} alt="" width={56} height={56} className="object-cover" />
            ) : (
              session?.user?.name?.[0]?.toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Hola, {session?.user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-500 text-sm">{session?.user?.email}</p>
          </div>
          {completedBookingsNeedingReview.length > 0 && (
            <div className="ml-auto bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-sm text-amber-700">
              ⭐ Tienes {completedBookingsNeedingReview.length} review(s) pendiente(s)
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-200 mb-6 overflow-x-auto">
          {TAB_CONFIG.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === id
                  ? 'bg-[#1B3A6B] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon size={15} />
              {label}
              {id === 'requests' && requests.filter((r) => r.status === 'PENDING').length > 0 && (
                <span className="bg-[#F97316] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {requests.filter((r) => r.status === 'PENDING').length}
                </span>
              )}
              {id === 'reviews' && completedBookingsNeedingReview.length > 0 && (
                <span className="bg-amber-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {completedBookingsNeedingReview.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ===== POINTS TAB ===== */}
        {activeTab === 'points' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <PointsBalance points={pointsData?.balance || 0} />
                <Link href="/buy-points" className="block mt-3">
                  <Button className="w-full" variant="orange">
                    <Coins size={16} className="mr-2" />
                    Comprar más puntos
                  </Button>
                </Link>
              </div>
              <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900">Historial de transacciones</h3>
                </div>
                {!pointsData?.transactions?.length ? (
                  <div className="py-12 text-center text-gray-400">
                    <Coins size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">Sin transacciones todavía</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {pointsData.transactions.map((tx: any) => (
                      <div key={tx.id} className="flex items-center gap-3 px-6 py-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          tx.amount > 0 ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {tx.amount > 0
                            ? <ArrowUpRight size={16} className="text-green-600" />
                            : <ArrowDownRight size={16} className="text-red-600" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{tx.description}</p>
                          <p className="text-xs text-gray-400">{formatDate(tx.createdAt)}</p>
                        </div>
                        <span className={`font-bold text-sm ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {tx.amount > 0 ? '+' : ''}{formatPoints(tx.amount)} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===== MY CAR TAB ===== */}
        {activeTab === 'car' && (
          <div>
            {!myCar ? (
              <div className="text-center py-20">
                <Car size={48} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No tienes ningún coche publicado</h3>
                <p className="text-gray-500 mb-6">Publica tu coche y empieza a ganar puntos</p>
                <Link href="/publish">
                  <Button size="lg" variant="orange">
                    <Plus size={18} className="mr-2" />
                    Publicar mi coche
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CategoryBadge category={myCar.category} />
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          myCar.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {myCar.isAvailable ? '● Activo' : '○ Inactivo'}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {myCar.brand} {myCar.model} ({myCar.year})
                      </h2>
                      <p className="text-gray-500 text-sm">{myCar.city} • {myCar.pointsPerDay} pts/día</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/car/${myCar.id}`}>
                        <Button variant="outline" size="sm">Ver anuncio</Button>
                      </Link>
                      <Link href={`/publish?edit=${myCar.id}`}>
                        <Button variant="outline" size="sm">
                          <Edit size={14} className="mr-1" />
                          Editar
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant={myCar.isAvailable ? 'destructive' : 'default'}
                        onClick={handleToggleCar}
                      >
                        {myCar.isAvailable
                          ? <><ToggleRight size={14} className="mr-1" />Desactivar</>
                          : <><ToggleLeft size={14} className="mr-1" />Activar</>
                        }
                      </Button>
                    </div>
                  </div>

                  {myCar.photos?.[0] && (
                    <div className="relative h-48 rounded-xl overflow-hidden mb-4">
                      <Image src={myCar.photos[0]} alt="" fill className="object-cover" />
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-bold text-[#1B3A6B]">{myCar._count?.bookings || 0}</div>
                      <div className="text-xs text-gray-500">Reservas totales</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-bold text-amber-600">{myCar.pointsPerDay}</div>
                      <div className="text-xs text-gray-500">Puntos/día</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-bold text-green-600">{myCar._count?.reviews || 0}</div>
                      <div className="text-xs text-gray-500">Valoraciones</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== MY BOOKINGS TAB ===== */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="text-center py-20">
                <Calendar size={48} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Sin reservas todavía</h3>
                <p className="text-gray-500 mb-6">Busca un coche y haz tu primera reserva</p>
                <Link href="/search">
                  <Button size="lg">Buscar coche</Button>
                </Link>
              </div>
            ) : (
              bookings.map((booking) => {
                const statusConf = STATUS_CONFIG[booking.status as BookingStatus]
                const StatusIcon = statusConf.icon
                return (
                  <div key={booking.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex items-start gap-4">
                      {booking.car.photos?.[0] && (
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                          <Image src={booking.car.photos[0]} alt="" fill className="object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {booking.car.brand} {booking.car.model}
                            </h3>
                            <p className="text-sm text-gray-500">{booking.car.city}</p>
                          </div>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${statusConf.color}`}>
                            <StatusIcon size={11} />
                            {statusConf.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span>{formatDate(booking.startDate)} → {formatDate(booking.endDate)}</span>
                          <span className="font-medium text-amber-600">{booking.pointsUsed} pts</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Link href={`/car/${booking.carId}`}>
                            <Button variant="outline" size="sm">Ver coche</Button>
                          </Link>
                          {['PENDING', 'CONFIRMED'].includes(booking.status) && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => handleBookingAction(booking.id, 'cancel')}
                            >
                              Cancelar
                            </Button>
                          )}
                          {booking.status === 'COMPLETED' && !booking.reviews?.some((r: any) => r.reviewerId === session?.user?.id) && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-amber-600 border-amber-200 hover:bg-amber-50"
                              onClick={() => setReviewModal({
                                bookingId: booking.id,
                                reviewedId: booking.car.userId,
                                carId: booking.carId
                              })}
                            >
                              <Star size={13} className="mr-1" />
                              Dejar review
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ===== REQUESTS TAB ===== */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-20">
                <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Sin solicitudes recibidas</h3>
                <p className="text-gray-500">Cuando alguien solicite tu coche, aparecerá aquí</p>
              </div>
            ) : (
              requests.map((booking) => {
                const statusConf = STATUS_CONFIG[booking.status as BookingStatus]
                return (
                  <div key={booking.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                        {booking.requester.avatar ? (
                          <Image src={booking.requester.avatar} alt="" width={48} height={48} className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#1B3A6B] text-white font-bold">
                            {booking.requester.name?.[0]}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-gray-900">{booking.requester.name}</h3>
                            <p className="text-sm text-gray-500">
                              {booking.car.brand} {booking.car.model} • {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                            </p>
                            <p className="text-sm font-medium text-amber-600 mt-0.5">{booking.pointsUsed} pts • {booking.totalDays} días</p>
                          </div>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusConf.color}`}>
                            {statusConf.label}
                          </span>
                        </div>
                        {booking.message && (
                          <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg px-3 py-2 italic">
                            "{booking.message}"
                          </p>
                        )}
                        {booking.status === 'PENDING' && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, 'confirm')}
                            >
                              <CheckCircle2 size={14} className="mr-1" />
                              Aceptar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => handleBookingAction(booking.id, 'reject')}
                            >
                              <XCircle size={14} className="mr-1" />
                              Rechazar
                            </Button>
                          </div>
                        )}
                        {booking.status === 'COMPLETED' && !booking.reviews?.some((r: any) => r.reviewerId === session?.user?.id) && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3 text-amber-600 border-amber-200 hover:bg-amber-50"
                            onClick={() => setReviewModal({
                              bookingId: booking.id,
                              reviewedId: booking.requesterId,
                              carId: booking.carId
                            })}
                          >
                            <Star size={13} className="mr-1" />
                            Valorar conductor
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ===== REVIEWS TAB ===== */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {completedBookingsNeedingReview.length === 0 ? (
              <div className="text-center py-20">
                <Star size={48} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Sin reviews pendientes</h3>
                <p className="text-gray-500">Tus reviews aparecerán aquí cuando completes reservas</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500">Tienes {completedBookingsNeedingReview.length} viaje(s) por valorar. Las reviews se cierran 7 días después del viaje.</p>
                {completedBookingsNeedingReview.map((booking) => (
                  <div key={booking.id} className="bg-white rounded-2xl p-5 border border-amber-100 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{booking.car.brand} {booking.car.model}</h3>
                        <p className="text-sm text-gray-500">{formatDate(booking.startDate)} → {formatDate(booking.endDate)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="orange"
                        onClick={() => setReviewModal({
                          bookingId: booking.id,
                          reviewedId: booking.car.userId,
                          carId: booking.carId
                        })}
                      >
                        <Star size={14} className="mr-1" />
                        Valorar
                      </Button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Dejar una valoración</h2>
            <div className="flex justify-center mb-4">
              <InteractiveStars value={reviewRating} onChange={setReviewRating} />
            </div>
            <Textarea
              placeholder="Cuéntanos tu experiencia (opcional)..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={4}
              className="mb-4"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setReviewModal(null)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={submitReview} disabled={reviewLoading || reviewRating === 0}>
                {reviewLoading ? <Loader2 size={16} className="animate-spin" /> : 'Enviar valoración'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
