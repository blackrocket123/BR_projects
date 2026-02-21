import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Shield, Star, Car, Calendar } from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { CarCard } from '@/components/shared/CarCard'
import { ReviewStars } from '@/components/shared/ReviewStars'
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'

export default async function ProfilePage({ params }: { params: { id: string } }) {
  let user: any
  try {
    const res = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/users/${params.id}/profile`, {
      cache: 'no-store',
    })
    if (!res.ok) notFound()
    const data = await res.json()
    user = data.user
  } catch {
    // Fallback: direct DB query
    user = await prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true, name: true, avatar: true, dniVerified: true, createdAt: true,
        cars: {
          where: { isAvailable: true },
          include: {
            user: { select: { id: true, name: true, avatar: true, dniVerified: true, createdAt: true } },
            reviews: { select: { rating: true } },
            _count: { select: { reviews: true, bookings: true } },
          },
        },
        reviewsReceived: {
          include: {
            reviewer: { select: { id: true, name: true, avatar: true } },
            car: { select: { id: true, brand: true, model: true } },
          },
          orderBy: { createdAt: 'desc' as const },
          take: 10,
        },
        _count: {
          select: {
            bookingsAsRequester: true,
            reviewsReceived: true,
          },
        },
      },
    })
    if (!user) notFound()
  }

  const avgRating = user.reviewsReceived?.length > 0
    ? user.reviewsReceived.reduce((acc: number, r: any) => acc + r.rating, 0) / user.reviewsReceived.length
    : null

  const carsWithRating = (user.cars || []).map((car: any) => ({
    ...car,
    avgRating: car.reviews?.length > 0
      ? car.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / car.reviews.length
      : null,
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Profile header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-[#1B3A6B] flex-shrink-0">
              {user.avatar ? (
                <Image src={user.avatar} alt={user.name || ''} width={80} height={80} className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                  {user.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                {user.dniVerified && (
                  <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    <Shield size={11} />
                    DNI Verificado
                  </span>
                )}
              </div>

              <p className="text-gray-400 text-sm mt-1">
                Miembro desde {formatDate(user.createdAt)}
              </p>

              {avgRating && (
                <div className="flex items-center gap-2 mt-2">
                  <ReviewStars rating={Math.round(avgRating)} size={16} />
                  <span className="font-semibold text-gray-700">{avgRating.toFixed(1)}</span>
                  <span className="text-gray-400 text-sm">({user.reviewsReceived?.length || 0} valoraciones)</span>
                </div>
              )}

              <div className="flex gap-6 mt-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-[#1B3A6B]">{user.cars?.length || 0}</div>
                  <div className="text-xs text-gray-400">Coches publicados</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-[#1B3A6B]">{user._count?.bookingsAsRequester || 0}</div>
                  <div className="text-xs text-gray-400">Viajes como guest</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-[#1B3A6B]">{user._count?.reviewsReceived || 0}</div>
                  <div className="text-xs text-gray-400">Valoraciones</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cars */}
        {carsWithRating.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Car size={18} className="text-[#1B3A6B]" />
              Coches publicados
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {carsWithRating.map((car: any) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Star size={18} className="text-amber-500" />
            Valoraciones recibidas
          </h2>

          {!user.reviewsReceived?.length ? (
            <div className="text-center py-8 text-gray-400">
              <Star size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Sin valoraciones todavía</p>
            </div>
          ) : (
            <div className="space-y-4">
              {user.reviewsReceived.map((review: any) => (
                <div key={review.id} className="flex gap-3 pb-4 border-b border-gray-50 last:border-0">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                    {review.reviewer.avatar ? (
                      <Image src={review.reviewer.avatar} alt="" width={36} height={36} className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1B3A6B] text-white text-sm font-medium">
                        {review.reviewer.name?.[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{review.reviewer.name}</span>
                      <ReviewStars rating={review.rating} size={13} />
                    </div>
                    {review.comment && (
                      <p className="text-sm text-gray-600">{review.comment}</p>
                    )}
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                      <Calendar size={11} />
                      {formatDate(review.createdAt)}
                      {review.car && (
                        <>
                          <span>•</span>
                          <Link href={`/car/${review.car.id}`} className="hover:text-[#1B3A6B] hover:underline">
                            {review.car.brand} {review.car.model}
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
