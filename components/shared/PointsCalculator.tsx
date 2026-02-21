'use client'

import { useMemo } from 'react'
import { differenceInDays } from 'date-fns'
import { Coins, Calendar, ArrowRight } from 'lucide-react'
import { formatDate, formatPoints } from '@/lib/utils'
import { CarCategory } from '@prisma/client'
import { POINTS_TABLE } from '@/lib/points'

interface PointsCalculatorProps {
  startDate: Date | null
  endDate: Date | null
  category: CarCategory
  pointsPerDay: number
  userPoints?: number
}

export function PointsCalculator({
  startDate,
  endDate,
  category,
  pointsPerDay,
  userPoints,
}: PointsCalculatorProps) {
  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    return Math.max(1, differenceInDays(endDate, startDate))
  }, [startDate, endDate])

  const totalPoints = totalDays * pointsPerDay
  const hasEnoughPoints = userPoints !== undefined ? userPoints >= totalPoints : true

  if (!startDate || !endDate || totalDays === 0) {
    return (
      <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-center text-sm text-gray-500">
        Selecciona las fechas para ver el coste
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
        <Coins className="text-amber-500" size={18} />
        Resumen del coste
      </h4>

      {/* Date range */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar size={14} />
        <span>{formatDate(startDate)}</span>
        <ArrowRight size={12} />
        <span>{formatDate(endDate)}</span>
      </div>

      {/* Calculation */}
      <div className="space-y-1 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>{totalDays} {totalDays === 1 ? 'día' : 'días'} × {formatPoints(pointsPerDay)} pts/día</span>
          <span className="font-semibold text-amber-700">{formatPoints(totalPoints)} pts</span>
        </div>
      </div>

      {/* Total */}
      <div className="border-t border-amber-200 pt-3 flex justify-between items-center">
        <span className="font-semibold text-gray-900">Total</span>
        <div className="text-right">
          <div className="text-2xl font-bold text-amber-700">{formatPoints(totalPoints)}</div>
          <div className="text-xs text-amber-600">puntos</div>
        </div>
      </div>

      {/* Points check */}
      {userPoints !== undefined && (
        <div className={`text-xs rounded-lg px-3 py-2 ${
          hasEnoughPoints
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {hasEnoughPoints
            ? `✓ Tienes ${formatPoints(userPoints)} pts. Te quedarán ${formatPoints(userPoints - totalPoints)} pts.`
            : `✗ Te faltan ${formatPoints(totalPoints - userPoints)} pts. Tienes ${formatPoints(userPoints)} pts.`
          }
        </div>
      )}
    </div>
  )
}
