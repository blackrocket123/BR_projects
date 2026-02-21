'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Coins, Check, Loader2, ArrowRight, Zap } from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { PointsBalance } from '@/components/shared/PointsBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { POINT_PACKS, POINTS_PRICE_EUR } from '@/lib/points'
import { formatCurrency, formatPoints } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function BuyPointsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [userPoints, setUserPoints] = useState(0)
  const [selectedPack, setSelectedPack] = useState<number | null>(null)
  const [customPoints, setCustomPoints] = useState('')
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/buy-points')
      return
    }
    if (session) {
      fetch('/api/users/me/points')
        .then((r) => r.json())
        .then((d) => {
          setUserPoints(d.balance || 0)
          setPageLoading(false)
        })
        .catch(() => setPageLoading(false))
    }
  }, [session, status, router])

  // Check for successful payment
  useEffect(() => {
    if (searchParams.get('session_id')) {
      toast.success('¡Pago completado! Los puntos se acreditarán en breve.')
    }
  }, [searchParams])

  const getPointsToCheckout = () => {
    if (customPoints) return parseInt(customPoints)
    if (selectedPack !== null) return selectedPack
    return 0
  }

  const handleCheckout = async () => {
    const points = getPointsToCheckout()
    if (!points || points < 10) {
      toast.error('Selecciona un pack o introduce al menos 10 puntos')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/points/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          points,
          successUrl: `${window.location.origin}/buy-points?success=1`,
          cancelUrl: `${window.location.origin}/buy-points`,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Error al iniciar el pago')
        return
      }
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      toast.error('Error al conectar con el servidor de pagos')
    } finally {
      setLoading(false)
    }
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="animate-spin text-[#1B3A6B]" size={32} />
        </div>
      </div>
    )
  }

  const pointsToBuy = getPointsToCheckout()
  const totalPrice = pointsToBuy * POINTS_PRICE_EUR

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userPoints={userPoints} />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Comprar Puntos</h1>
          <p className="text-gray-500">Puntos extra para reservar coches de categorías superiores o cuando se te acaben</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left - Packs */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-semibold text-gray-900">Packs populares</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {POINT_PACKS.map((pack) => (
                <button
                  key={pack.points}
                  onClick={() => {
                    setSelectedPack(pack.points)
                    setCustomPoints('')
                  }}
                  className={`relative p-5 rounded-2xl border-2 text-left transition-all ${
                    selectedPack === pack.points && !customPoints
                      ? 'border-[#1B3A6B] bg-[#1B3A6B]/5'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {pack.popular && (
                    <div className="absolute -top-2 left-4">
                      <span className="bg-[#F97316] text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Zap size={10} />
                        MÁS POPULAR
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Coins className="text-amber-500" size={24} />
                      <span className="text-2xl font-bold text-gray-900">{pack.points}</span>
                      <span className="text-gray-500 text-sm">pts</span>
                    </div>
                    {selectedPack === pack.points && !customPoints && (
                      <Check className="text-[#1B3A6B]" size={20} />
                    )}
                  </div>

                  <div className="text-2xl font-bold text-[#1B3A6B] mb-1">
                    {formatCurrency(pack.price)}
                  </div>
                  <div className="text-xs text-gray-400">
                    {formatCurrency(pack.price / pack.points)}/punto
                    {' '}
                    <span className="text-green-600 font-medium">
                      (ahorro vs {formatCurrency(POINTS_PRICE_EUR)}/pt)
                    </span>
                  </div>

                  <div className="mt-3 text-xs text-gray-500 space-y-0.5">
                    <p>≈ {Math.floor(pack.points / 25)} días en SUV</p>
                    <p>≈ {Math.floor(pack.points / 15)} días en Compacto</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-medium text-gray-900 mb-3">Cantidad personalizada</h3>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Coins className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" size={16} />
                  <Input
                    type="number"
                    placeholder="Número de puntos (mín. 10)"
                    min={10}
                    max={10000}
                    value={customPoints}
                    onChange={(e) => {
                      setCustomPoints(e.target.value)
                      setSelectedPack(null)
                    }}
                    className="pl-9"
                  />
                </div>
                {customPoints && (
                  <div className="flex items-center px-4 bg-gray-50 rounded-lg border text-sm font-medium text-gray-700 whitespace-nowrap">
                    {formatCurrency(parseInt(customPoints) * POINTS_PRICE_EUR)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right - Checkout */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Resumen</h3>

              <PointsBalance points={userPoints} />

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Puntos actuales</span>
                  <span>{formatPoints(userPoints)} pts</span>
                </div>
                {pointsToBuy > 0 && (
                  <>
                    <div className="flex justify-between text-gray-500">
                      <span>Puntos a comprar</span>
                      <span className="text-green-600 font-medium">+{formatPoints(pointsToBuy)} pts</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-2">
                      <span>Total puntos</span>
                      <span className="text-[#1B3A6B]">{formatPoints(userPoints + pointsToBuy)} pts</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Pago</span>
                      <span className="text-[#1B3A6B]">{formatCurrency(totalPrice)}</span>
                    </div>
                  </>
                )}
              </div>

              <Button
                className="w-full mt-4"
                size="lg"
                variant="orange"
                onClick={handleCheckout}
                disabled={!pointsToBuy || loading}
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin mr-2" />
                ) : (
                  <ArrowRight size={18} className="mr-2" />
                )}
                Ir al pago con Stripe
              </Button>

              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-400">
                <svg viewBox="0 0 32 32" className="w-6 h-6" fill="currentColor">
                  <path d="M0 16C0 7.163 7.163 0 16 0s16 7.163 16 16-7.163 16-16 16S0 24.837 0 16z" fill="#6772E5"/>
                  <path d="M15.21 11.79c-.47-.19-.95-.29-1.42-.29-1.74 0-2.84.93-2.84 2.39 0 1.3.79 1.97 2.07 2.52.79.35 1.05.58 1.05.97 0 .38-.32.6-.87.6-.71 0-1.45-.24-2.04-.62l-.28 1.74c.65.35 1.48.55 2.33.55 1.88 0 3.04-.93 3.04-2.47 0-1.32-.8-2.01-2.18-2.58-.74-.29-.97-.52-.97-.88 0-.31.27-.49.74-.49.55 0 1.15.18 1.62.47l.27-1.71-.52.2z" fill="#fff"/>
                </svg>
                Pago seguro con Stripe
              </div>

              <p className="text-xs text-center text-gray-400 mt-2">
                Los puntos se acreditan automáticamente al confirmar el pago
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12 bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Preguntas frecuentes</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            {[
              { q: '¿Para qué sirven los puntos?', a: 'Para reservar coches en SwapDrive. Cada categoría tiene un coste en puntos por día.' },
              { q: '¿Los puntos caducan?', a: 'No. Los puntos que compras o ganas no tienen fecha de caducidad.' },
              { q: '¿Puedo pedir un reembolso?', a: 'Los puntos comprados no son reembolsables, pero los puntos de reservas canceladas sí se devuelven.' },
              { q: '¿Por qué comprar puntos?', a: 'Si tu coche es de categoría inferior o quieres reservar más días de los que has generado.' },
            ].map(({ q, a }) => (
              <div key={q}>
                <p className="font-medium text-gray-900 mb-1">{q}</p>
                <p className="text-gray-500">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
