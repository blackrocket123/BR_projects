'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, X, MapPin, Filter } from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { CarCard } from '@/components/shared/CarCard'
import { MapView } from '@/components/maps/MapView'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CarWithOwner } from '@/types'
import { CarCategory } from '@prisma/client'
import { getCategoryLabel } from '@/lib/points'

const CATEGORIES: CarCategory[] = ['MICRO', 'COMPACT', 'SEDAN', 'SUV', 'LUXURY', 'VAN']
const CITIES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Zaragoza', 'Palma']

export default function SearchPage() {
  const searchParams = useSearchParams()
  const [cars, setCars] = useState<CarWithOwner[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCar, setSelectedCar] = useState<string | null>(null)
  const [showMap, setShowMap] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    category: (searchParams.get('category') || '') as CarCategory | '',
    seats: searchParams.get('seats') || '',
    transmission: searchParams.get('transmission') || '',
    fuel: searchParams.get('fuel') || '',
  })

  const fetchCars = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value)
      })
      const res = await fetch(`/api/cars?${params}`)
      const data = await res.json()
      setCars(data.cars || [])
    } catch (error) {
      console.error('Error fetching cars:', error)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  const clearFilters = () => {
    setFilters({ city: '', startDate: '', endDate: '', category: '', seats: '', transmission: '', fuel: '' })
  }

  const activeFiltersCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Search bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto flex gap-2 flex-wrap">
          {/* City search */}
          <div className="relative flex-1 min-w-[200px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <Input
              placeholder="Ciudad..."
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="pl-9 h-9"
            />
          </div>

          {/* Dates */}
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="h-9 w-40"
            min={new Date().toISOString().split('T')[0]}
          />
          <Input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="h-9 w-40"
            min={filters.startDate || new Date().toISOString().split('T')[0]}
          />

          {/* Category */}
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value as CarCategory | '' })}
            className="h-9 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
            ))}
          </select>

          {/* Filters button */}
          <Button
            variant={showFilters ? 'default' : 'outline'}
            size="sm"
            className="h-9 gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={15} />
            Filtros
            {activeFiltersCount > 0 && (
              <span className="bg-[#F97316] text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          {activeFiltersCount > 0 && (
            <Button variant="ghost" size="sm" className="h-9" onClick={clearFilters}>
              <X size={15} />
              Limpiar
            </Button>
          )}

          {/* Map toggle */}
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => setShowMap(!showMap)}
          >
            {showMap ? '📋 Lista' : '🗺️ Mapa'}
          </Button>
        </div>

        {/* Extra filters */}
        {showFilters && (
          <div className="max-w-7xl mx-auto mt-3 flex gap-2 flex-wrap">
            <select
              value={filters.seats}
              onChange={(e) => setFilters({ ...filters, seats: e.target.value })}
              className="h-9 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="">Plazas (todas)</option>
              {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>{n}+ plazas</option>
              ))}
            </select>

            <select
              value={filters.transmission}
              onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}
              className="h-9 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="">Transmisión (todas)</option>
              <option value="MANUAL">Manual</option>
              <option value="AUTOMATIC">Automático</option>
            </select>

            <select
              value={filters.fuel}
              onChange={(e) => setFilters({ ...filters, fuel: e.target.value })}
              className="h-9 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="">Combustible (todos)</option>
              <option value="GASOLINE">Gasolina</option>
              <option value="DIESEL">Diésel</option>
              <option value="ELECTRIC">Eléctrico</option>
              <option value="HYBRID">Híbrido</option>
            </select>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex max-w-7xl mx-auto w-full px-4 py-4 gap-4">
        {/* Car list */}
        <div className={`${showMap ? 'w-2/5' : 'w-full'} overflow-y-auto max-h-[calc(100vh-160px)]`}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {loading ? 'Buscando...' : `${cars.length} coches encontrados`}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : cars.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay coches disponibles</h3>
              <p className="text-gray-500 text-sm">Prueba cambiando los filtros o la ciudad</p>
              <Button onClick={clearFilters} variant="outline" className="mt-4">
                Limpiar filtros
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {cars.map((car) => (
                <div
                  key={car.id}
                  onMouseEnter={() => setSelectedCar(car.id)}
                  onMouseLeave={() => setSelectedCar(null)}
                  className={`transition-all ${selectedCar === car.id ? 'ring-2 ring-[#F97316] rounded-2xl' : ''}`}
                >
                  <CarCard car={car} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        {showMap && (
          <div className="flex-1 sticky top-44 h-[calc(100vh-160px)] rounded-2xl overflow-hidden">
            <MapView
              cars={cars}
              center={[-3.7038, 40.4168]}
              zoom={6}
              onCarClick={(id) => {
                const el = document.getElementById(`car-${id}`)
                el?.scrollIntoView({ behavior: 'smooth' })
                setSelectedCar(id)
              }}
              selectedCarId={selectedCar || undefined}
              height="100%"
            />
          </div>
        )}
      </div>
    </div>
  )
}
