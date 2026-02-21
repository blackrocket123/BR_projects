import { CarCategory } from '@prisma/client'

// Points per day per category
export const POINTS_TABLE: Record<CarCategory, number> = {
  MICRO: 10,
  COMPACT: 15,
  SEDAN: 20,
  SUV: 25,
  LUXURY: 40,
  VAN: 30,
}

// Price in EUR per point
export const POINTS_PRICE_EUR = 0.50

// Predefined packs [points, price]
export const POINT_PACKS = [
  { points: 50, price: 25, popular: false },
  { points: 100, price: 47, popular: true },
  { points: 200, price: 89, popular: false },
  { points: 500, price: 199, popular: false },
]

// Cancellation penalty (hours before start)
export const CANCEL_PENALTY_HOURS = 48
export const CANCEL_PENALTY_POINTS = 20

// Category hierarchy (lower index = lower category)
export const CATEGORY_HIERARCHY: CarCategory[] = [
  'MICRO',
  'COMPACT',
  'SEDAN',
  'SUV',
  'VAN',
  'LUXURY',
]

export function getCategoryLevel(category: CarCategory): number {
  return CATEGORY_HIERARCHY.indexOf(category)
}

export function canRentCategory(
  requesterCategory: CarCategory,
  targetCategory: CarCategory
): boolean {
  // Can rent same or lower category
  return getCategoryLevel(requesterCategory) >= getCategoryLevel(targetCategory)
}

export function calculatePointsForBooking(
  category: CarCategory,
  totalDays: number
): number {
  return POINTS_TABLE[category] * totalDays
}

export function calculateEurForPoints(points: number): number {
  return points * POINTS_PRICE_EUR
}

export function getCategoryLabel(category: CarCategory): string {
  const labels: Record<CarCategory, string> = {
    MICRO: 'Micro',
    COMPACT: 'Compacto',
    SEDAN: 'Sedán',
    SUV: 'SUV',
    LUXURY: 'Lujo',
    VAN: 'Furgoneta',
  }
  return labels[category]
}

export function getCategoryColor(category: CarCategory): string {
  const colors: Record<CarCategory, string> = {
    MICRO: 'bg-green-100 text-green-800',
    COMPACT: 'bg-blue-100 text-blue-800',
    SEDAN: 'bg-purple-100 text-purple-800',
    SUV: 'bg-orange-100 text-orange-800',
    LUXURY: 'bg-yellow-100 text-yellow-800',
    VAN: 'bg-gray-100 text-gray-800',
  }
  return colors[category]
}
