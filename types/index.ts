import { Car, User, Booking, Review, PointTransaction, CarCategory, BookingStatus } from '@prisma/client'

export type CarWithOwner = Car & {
  user: Pick<User, 'id' | 'name' | 'avatar' | 'dniVerified' | 'createdAt'>
  reviews: (Review & {
    reviewer: Pick<User, 'id' | 'name' | 'avatar'>
  })[]
  _count?: {
    reviews: number
    bookings: number
  }
  avgRating?: number
}

export type BookingWithDetails = Booking & {
  car: Car & {
    user: Pick<User, 'id' | 'name' | 'avatar'>
  }
  requester: Pick<User, 'id' | 'name' | 'avatar' | 'phone'>
  reviews?: Review[]
}

export type UserProfile = User & {
  cars: Car[]
  _count: {
    bookingsAsRequester: number
    reviewsReceived: number
  }
  avgRating?: number
}

export type PointsData = {
  balance: number
  transactions: PointTransaction[]
}

export interface SearchFilters {
  city?: string
  startDate?: string
  endDate?: string
  category?: CarCategory
  seats?: number
  transmission?: string
  fuel?: string
}

export interface BookingRequest {
  carId: string
  startDate: string
  endDate: string
  message?: string
}

export interface PointPurchaseRequest {
  points: number
  successUrl: string
  cancelUrl: string
}

// Extend next-auth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
