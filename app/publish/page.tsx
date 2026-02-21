'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Car, Image as ImageIcon, MapPin, Calendar, CheckCircle2, Loader2, ChevronRight, ChevronLeft } from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { POINTS_TABLE } from '@/lib/points'
import { CarCategory } from '@prisma/client'
import toast from 'react-hot-toast'

const STEPS = [
  { id: 1, title: 'Datos del coche', icon: Car },
  { id: 2, title: 'Fotos', icon: ImageIcon },
  { id: 3, title: 'Ubicación', icon: MapPin },
  { id: 4, title: 'Publicar', icon: CheckCircle2 },
]

const CATEGORIES: { value: CarCategory; label: string }[] = [
  { value: 'MICRO', label: 'Micro (ej. Smart, Fiat 500)' },
  { value: 'COMPACT', label: 'Compacto (ej. Golf, Clio)' },
  { value: 'SEDAN', label: 'Sedán (ej. BMW 3, Audi A4)' },
  { value: 'SUV', label: 'SUV (ej. RAV4, Tiguan)' },
  { value: 'LUXURY', label: 'Lujo (ej. Mercedes E, Tesla)' },
  { value: 'VAN', label: 'Furgoneta/Minibús' },
]

const FEATURES_OPTIONS = [
  'Climatizador', 'Bluetooth', 'GPS', 'Cámara trasera', 'Cámara 360°',
  'Apple CarPlay', 'Android Auto', 'Techo panorámico', 'Asientos calefactados',
  'Control de velocidad', 'Asistente de aparcamiento', 'Carga USB',
]

const CITIES_ES = [
  'Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga',
  'Zaragoza', 'Palma', 'Las Palmas', 'Alicante', 'Murcia', 'Valladolid',
  'Córdoba', 'Vigo', 'Granada', 'Pamplona', 'San Sebastián', 'Santander',
]

export default function PublishPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    category: '' as CarCategory | '',
    seats: 5,
    transmission: 'MANUAL',
    fuel: 'GASOLINE',
    description: '',
    features: [] as string[],
    photos: [] as string[],
    city: '',
    address: '',
    latitude: 40.4168,
    longitude: -3.7038,
  })

  const [photoInput, setPhotoInput] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/publish')
    }
  }, [status, router])

  const updateForm = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const toggleFeature = (feature: string) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }))
  }

  const addPhotoUrl = () => {
    const url = photoInput.trim()
    if (!url) return
    if (form.photos.includes(url)) {
      toast.error('Esta URL ya fue añadida')
      return
    }
    setForm((prev) => ({ ...prev, photos: [...prev.photos, url] }))
    setPhotoInput('')
  }

  const removePhoto = (url: string) => {
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((p) => p !== url) }))
  }

  const canProceed = () => {
    if (step === 1) {
      return form.brand && form.model && form.year && form.category && form.seats && form.transmission && form.fuel
    }
    if (step === 2) return form.photos.length >= 4
    if (step === 3) return form.city
    return true
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Error al publicar el coche')
        return
      }
      toast.success('¡Coche publicado con éxito!')
      router.push(`/car/${data.car.id}`)
    } catch {
      toast.error('Error al publicar el coche')
    } finally {
      setSubmitting(false)
    }
  }

  const pointsPerDay = form.category ? POINTS_TABLE[form.category as CarCategory] : null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Publica tu coche</h1>
          <p className="text-gray-500">Completa los pasos para empezar a ganar puntos</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                step === s.id
                  ? 'bg-[#1B3A6B] text-white'
                  : step > s.id
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                <s.icon size={14} />
                <span className="hidden sm:block">{s.title}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-8 h-0.5 mx-1 ${step > s.id ? 'bg-green-300' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Datos básicos del coche</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Marca *</label>
                  <Input placeholder="Volkswagen" value={form.brand} onChange={(e) => updateForm('brand', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Modelo *</label>
                  <Input placeholder="Golf" value={form.model} onChange={(e) => updateForm('model', e.target.value)} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Año *</label>
                <Input
                  type="number"
                  min={2000}
                  max={new Date().getFullYear() + 1}
                  value={form.year}
                  onChange={(e) => updateForm('year', parseInt(e.target.value))}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Categoría *</label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => updateForm('category', cat.value)}
                      className={`text-left px-3 py-2.5 rounded-xl border text-sm transition-all ${
                        form.category === cat.value
                          ? 'border-[#1B3A6B] bg-[#1B3A6B]/5 text-[#1B3A6B] font-medium'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                {pointsPerDay && (
                  <p className="text-sm text-amber-600 font-medium mt-2">
                    ✓ Ganarás {pointsPerDay} puntos por día de alquiler
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Plazas *</label>
                  <select
                    value={form.seats}
                    onChange={(e) => updateForm('seats', parseInt(e.target.value))}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <option key={n} value={n}>{n} plazas</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Transmisión *</label>
                  <select
                    value={form.transmission}
                    onChange={(e) => updateForm('transmission', e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="MANUAL">Manual</option>
                    <option value="AUTOMATIC">Automático</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Combustible *</label>
                  <select
                    value={form.fuel}
                    onChange={(e) => updateForm('fuel', e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="GASOLINE">Gasolina</option>
                    <option value="DIESEL">Diésel</option>
                    <option value="ELECTRIC">Eléctrico</option>
                    <option value="HYBRID">Híbrido</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Descripción</label>
                <Textarea
                  placeholder="Describe tu coche: estado, características especiales, ideal para..."
                  value={form.description}
                  onChange={(e) => updateForm('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Equipamiento</label>
                <div className="flex flex-wrap gap-2">
                  {FEATURES_OPTIONS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFeature(f)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                        form.features.includes(f)
                          ? 'bg-[#1B3A6B] text-white border-[#1B3A6B]'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 - PHOTOS */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Fotos del coche</h2>
                <p className="text-sm text-gray-500">Mínimo 4 fotos. Usa URLs de imágenes en línea.</p>
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="https://ejemplo.com/foto-coche.jpg"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addPhotoUrl()}
                />
                <Button type="button" onClick={addPhotoUrl} variant="outline">Añadir</Button>
              </div>

              {form.photos.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {form.photos.map((url, i) => (
                    <div key={i} className="relative group">
                      <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                        <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60"><rect fill="%23e5e7eb" width="100" height="60"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="10" fill="%236b7280">Error cargando</text></svg>'
                        }} />
                      </div>
                      <button
                        onClick={() => removePhoto(url)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                          Principal
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
                  <ImageIcon size={32} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-sm text-gray-400">Añade al menos 4 fotos de tu coche</p>
                  <p className="text-xs text-gray-300 mt-1">Puedes usar URLs de Unsplash, Imgur, etc.</p>
                </div>
              )}

              {form.photos.length < 4 && (
                <p className="text-sm text-amber-600">
                  Necesitas al menos 4 fotos ({4 - form.photos.length} más)
                </p>
              )}
            </div>
          )}

          {/* STEP 3 - LOCATION */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-1">Ubicación del coche</h2>
              <p className="text-sm text-gray-500">La ubicación exacta solo se comparte con el conductor al confirmar la reserva.</p>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Ciudad *</label>
                <select
                  value={form.city}
                  onChange={(e) => updateForm('city', e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Selecciona una ciudad</option>
                  {CITIES_ES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Dirección aproximada</label>
                <Input
                  placeholder="Calle Mayor, 10 (solo para referencia interna)"
                  value={form.address}
                  onChange={(e) => updateForm('address', e.target.value)}
                />
              </div>

              <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
                <p className="font-medium mb-1">📍 Privacidad de ubicación</p>
                <p>En los listados públicos solo mostramos una ubicación aproximada (radio de 500m). La dirección exacta se comparte únicamente cuando la reserva es confirmada.</p>
              </div>
            </div>
          )}

          {/* STEP 4 - REVIEW */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Resumen antes de publicar</h2>

              <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Coche</span>
                  <span className="font-medium">{form.brand} {form.model} ({form.year})</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Categoría</span>
                  <span className="font-medium">{form.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Ciudad</span>
                  <span className="font-medium">{form.city}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Fotos</span>
                  <span className="font-medium">{form.photos.length} fotos</span>
                </div>
                <div className="flex justify-between text-sm border-t pt-3">
                  <span className="text-gray-500">Puntos que ganarás</span>
                  <span className="font-bold text-amber-600">{pointsPerDay} pts/día</span>
                </div>
              </div>

              {form.photos[0] && (
                <div className="relative h-40 rounded-xl overflow-hidden">
                  <img src={form.photos[0]} alt="" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-700">
                <p>Al publicar, tu coche será visible para todos los usuarios de SwapDrive en tu ciudad.</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => step > 1 ? setStep(step - 1) : router.push('/dashboard')}
          >
            <ChevronLeft size={16} className="mr-1" />
            {step === 1 ? 'Cancelar' : 'Anterior'}
          </Button>

          {step < 4 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              Siguiente
              <ChevronRight size={16} className="ml-1" />
            </Button>
          ) : (
            <Button
              variant="orange"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : (
                <CheckCircle2 size={16} className="mr-2" />
              )}
              Publicar coche
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
