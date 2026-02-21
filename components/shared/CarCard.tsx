'use client'

import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Users, Fuel, Settings } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { PointsBadge } from './PointsBadge'
import { CategoryBadge } from './CategoryBadge'
import { ReviewStars } from './ReviewStars'
import { CarWithOwner } from '@/types'
import { cn } from '@/lib/utils'

interface CarCardProps {
  car: CarWithOwner
  className?: string
  compact?: boolean
}

const fuelLabels: Record<string, string> = {
  GASOLINE: 'Gasolina',
  DIESEL: 'Diésel',
  ELECTRIC: 'Eléctrico',
  HYBRID: 'Híbrido',
}

const transmissionLabels: Record<string, string> = {
  MANUAL: 'Manual',
  AUTOMATIC: 'Automático',
}

export function CarCard({ car, className, compact = false }: CarCardProps) {
  const avgRating = car.avgRating
  const reviewCount = car._count?.reviews ?? car.reviews?.length ?? 0

  return (
    <Link href={`/car/${car.id}`}>
      <Card
        className={cn(
          'group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-sm',
          className
        )}
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          <div className={cn('relative bg-gray-100', compact ? 'h-40' : 'h-52')}>
            {car.photos[0] ? (
              <Image
                src={car.photos[0]}
                alt={`${car.brand} ${car.model}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                <span className="text-gray-400">Sin foto</span>
              </div>
            )}
          </div>

          {/* Category badge overlay */}
          <div className="absolute top-3 left-3">
            <CategoryBadge category={car.category} />
          </div>

          {/* Points badge overlay */}
          <div className="absolute top-3 right-3">
            <PointsBadge points={car.pointsPerDay} size="sm" showLabel />
            <span className="block text-center text-[10px] text-white font-medium mt-0.5 drop-shadow">
              /día
            </span>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Car name */}
          <h3 className="font-semibold text-gray-900 text-base leading-tight mb-1">
            {car.brand} {car.model}
          </h3>
          <p className="text-sm text-gray-500 mb-2">{car.year}</p>

          {/* Location */}
          <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
            <MapPin size={13} className="text-[#F97316] flex-shrink-0" />
            <span className="truncate">{car.city}</span>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <Users size={12} />
              {car.seats} plazas
            </span>
            <span className="flex items-center gap-1">
              <Settings size={12} />
              {transmissionLabels[car.transmission] || car.transmission}
            </span>
            <span className="flex items-center gap-1">
              <Fuel size={12} />
              {fuelLabels[car.fuel] || car.fuel}
            </span>
          </div>

          {/* Owner and rating */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {car.user.avatar ? (
                <Image
                  src={car.user.avatar}
                  alt={car.user.name || ''}
                  width={24}
                  height={24}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#1B3A6B] flex items-center justify-center">
                  <span className="text-white text-[10px] font-medium">
                    {car.user.name?.[0]?.toUpperCase()}
                  </span>
                </div>
              )}
              <span className="text-xs text-gray-600 truncate max-w-[80px]">
                {car.user.name}
              </span>
              {car.user.dniVerified && (
                <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">
                  ✓ DNI
                </span>
              )}
            </div>

            {avgRating !== null && avgRating !== undefined ? (
              <div className="flex items-center gap-1">
                <ReviewStars rating={Math.round(avgRating)} size={12} />
                <span className="text-xs text-gray-500">{avgRating.toFixed(1)}</span>
                {reviewCount > 0 && (
                  <span className="text-xs text-gray-400">({reviewCount})</span>
                )}
              </div>
            ) : (
              <span className="text-xs text-gray-400">Sin valoraciones</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
