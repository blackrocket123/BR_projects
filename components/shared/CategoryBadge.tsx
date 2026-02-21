import { CarCategory } from '@prisma/client'
import { getCategoryLabel, getCategoryColor } from '@/lib/points'
import { cn } from '@/lib/utils'
import { Car, Truck, Star, ArrowUp } from 'lucide-react'

interface CategoryBadgeProps {
  category: CarCategory
  className?: string
  size?: 'sm' | 'md'
}

const categoryIcons: Record<CarCategory, React.ReactNode> = {
  MICRO: <Car size={12} />,
  COMPACT: <Car size={12} />,
  SEDAN: <Car size={12} />,
  SUV: <Truck size={12} />,
  LUXURY: <Star size={12} />,
  VAN: <Truck size={12} />,
}

export function CategoryBadge({ category, className, size = 'md' }: CategoryBadgeProps) {
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        sizeClass,
        getCategoryColor(category),
        className
      )}
    >
      {categoryIcons[category]}
      {getCategoryLabel(category)}
    </span>
  )
}
