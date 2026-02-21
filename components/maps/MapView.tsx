'use client'

import { useEffect, useRef, useState } from 'react'
import { CarWithOwner } from '@/types'

interface MapViewProps {
  cars?: CarWithOwner[]
  center?: [number, number]
  zoom?: number
  onCarClick?: (carId: string) => void
  selectedCarId?: string
  height?: string
  singleCar?: {
    lat: number
    lng: number
    brand: string
    model: string
  }
}

const CATEGORY_COLORS: Record<string, string> = {
  MICRO: '#10B981',
  COMPACT: '#3B82F6',
  SEDAN: '#8B5CF6',
  SUV: '#F97316',
  LUXURY: '#F59E0B',
  VAN: '#6B7280',
}

export function MapView({
  cars = [],
  center = [-3.7038, 40.4168],
  zoom = 6,
  onCarClick,
  selectedCarId,
  height = '500px',
  singleCar,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!mapContainer.current) return

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN

    if (!token || token === 'pk.eyJ1IjoiZGVtbyIsImEiOiJkZW1vIn0.demo') {
      setError('Mapbox token no configurado')
      return
    }

    let mapboxgl: any

    const initMap = async () => {
      try {
        mapboxgl = (await import('mapbox-gl')).default
        mapboxgl.accessToken = token

        const map = new mapboxgl.Map({
          container: mapContainer.current!,
          style: 'mapbox://styles/mapbox/streets-v12',
          center,
          zoom,
        })

        mapRef.current = map

        map.on('load', () => {
          setMapLoaded(true)
        })

        map.addControl(new mapboxgl.NavigationControl(), 'top-right')

        return map
      } catch (err) {
        setError('Error al cargar el mapa')
        console.error('Map init error:', err)
      }
    }

    initMap()

    return () => {
      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Add markers when cars change
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    if (singleCar) {
      // Single car mode - show approximate location
      const el = document.createElement('div')
      el.className = 'map-marker-single'
      el.innerHTML = `
        <div style="
          background: #1B3A6B;
          color: white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          border: 3px solid white;
        ">🚗</div>
      `

      import('mapbox-gl').then(({ default: mapboxgl }) => {
        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([singleCar.lng, singleCar.lat])
          .setPopup(
            new mapboxgl.Popup({ offset: 25 }).setHTML(
              `<strong>${singleCar.brand} ${singleCar.model}</strong><br/><small>Ubicación aproximada (radio 500m)</small>`
            )
          )
          .addTo(mapRef.current!)

        markersRef.current.push(marker)
      })
      return
    }

    // Multiple cars mode
    cars.forEach((car) => {
      const color = CATEGORY_COLORS[car.category] || '#1B3A6B'
      const isSelected = car.id === selectedCarId

      const el = document.createElement('div')
      el.innerHTML = `
        <div style="
          background: ${isSelected ? '#F97316' : color};
          color: white;
          border-radius: 20px;
          padding: 4px 10px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          border: 2px solid white;
          cursor: pointer;
          transform: ${isSelected ? 'scale(1.1)' : 'scale(1)'};
          transition: all 0.2s;
        ">
          ${car.pointsPerDay} pts/día
        </div>
      `

      el.addEventListener('click', () => onCarClick?.(car.id))

      import('mapbox-gl').then(({ default: mapboxgl }) => {
        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([car.longitude, car.latitude])
          .setPopup(
            new mapboxgl.Popup({ offset: 25, closeButton: false }).setHTML(`
              <div style="padding: 4px;">
                <strong>${car.brand} ${car.model}</strong><br/>
                <small>${car.city} • ${car.pointsPerDay} pts/día</small>
              </div>
            `)
          )
          .addTo(mapRef.current!)

        markersRef.current.push(marker)
      })
    })
  }, [cars, mapLoaded, selectedCarId, singleCar])

  if (error) {
    return (
      <div
        style={{ height }}
        className="bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-2 border border-gray-200"
      >
        <span className="text-4xl">🗺️</span>
        <p className="text-gray-500 text-sm">{error}</p>
        <p className="text-gray-400 text-xs">Configura NEXT_PUBLIC_MAPBOX_TOKEN</p>
      </div>
    )
  }

  return (
    <div style={{ height }} className="relative rounded-xl overflow-hidden">
      <div ref={mapContainer} className="w-full h-full" />
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-3 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-500 text-sm">Cargando mapa...</span>
          </div>
        </div>
      )}
    </div>
  )
}
