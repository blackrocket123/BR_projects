'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ReviewStarsProps {
  rating: number
  maxRating?: number
  size?: number
  interactive?: boolean
  onRate?: (rating: number) => void
  className?: string
  showCount?: number
}

export function ReviewStars({
  rating,
  maxRating = 5,
  size = 16,
  interactive = false,
  onRate,
  className,
  showCount,
}: ReviewStarsProps) {
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1)

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {stars.map((star) => (
        <Star
          key={star}
          size={size}
          className={cn(
            'transition-colors',
            star <= rating
              ? 'fill-amber-400 text-amber-400'
              : 'fill-gray-100 text-gray-300',
            interactive && 'cursor-pointer hover:fill-amber-300 hover:text-amber-300'
          )}
          onClick={() => interactive && onRate?.(star)}
        />
      ))}
      {showCount !== undefined && (
        <span className="ml-1 text-sm text-gray-500">({showCount})</span>
      )}
    </div>
  )
}

export function InteractiveStars({
  value,
  onChange,
}: {
  value: number
  onChange: (rating: number) => void
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={32}
            className={cn(
              'transition-colors',
              star <= value
                ? 'fill-amber-400 text-amber-400'
                : 'fill-gray-100 text-gray-300 hover:fill-amber-200 hover:text-amber-200'
            )}
          />
        </button>
      ))}
    </div>
  )
}
