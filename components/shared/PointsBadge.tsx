'use client'

import { Coins } from 'lucide-react'
import { cn, formatPoints } from '@/lib/utils'

interface PointsBadgeProps {
  points: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showLabel?: boolean
}

export function PointsBadge({ points, size = 'md', className, showLabel = false }: PointsBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs gap-1 px-2 py-0.5',
    md: 'text-sm gap-1.5 px-3 py-1',
    lg: 'text-base gap-2 px-4 py-1.5',
  }

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 18,
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full font-semibold bg-amber-50 text-amber-700 border border-amber-200',
        sizeClasses[size],
        className
      )}
    >
      <Coins size={iconSizes[size]} className="text-amber-500" />
      <span>{formatPoints(points)}</span>
      {showLabel && <span className="font-normal text-amber-600">pts</span>}
    </div>
  )
}

export function PointsBalance({ points }: { points: number }) {
  return (
    <div className="flex flex-col items-center bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
      <div className="flex items-center gap-2 mb-1">
        <Coins className="text-amber-500 w-8 h-8" />
        <span className="text-4xl font-bold text-amber-700">{formatPoints(points)}</span>
      </div>
      <p className="text-amber-600 text-sm font-medium">puntos disponibles</p>
    </div>
  )
}
