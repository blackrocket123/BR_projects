'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { Menu, X, Car, Coins, User, LogOut, LayoutDashboard, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PointsBadge } from './PointsBadge'
import Image from 'next/image'

interface NavbarProps {
  userPoints?: number
}

export function Navbar({ userPoints }: NavbarProps) {
  const { data: session, status } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#1B3A6B] rounded-lg flex items-center justify-center">
              <Car size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl text-[#1B3A6B]">SwapDrive</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/search" className="text-sm text-gray-600 hover:text-[#1B3A6B] font-medium transition-colors">
              Buscar coche
            </Link>
            <Link href="/publish" className="text-sm text-gray-600 hover:text-[#1B3A6B] font-medium transition-colors">
              Publicar mi coche
            </Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {status === 'loading' ? (
              <div className="w-20 h-8 bg-gray-100 rounded animate-pulse" />
            ) : session ? (
              <>
                {userPoints !== undefined && (
                  <Link href="/dashboard?tab=points">
                    <PointsBadge points={userPoints} size="sm" />
                  </Link>
                )}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  >
                    {session.user?.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || ''}
                        width={32}
                        height={32}
                        className="rounded-full object-cover border-2 border-[#1B3A6B]/20"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-[#1B3A6B] rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-medium">
                          {session.user?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard size={16} />
                        Mi Panel
                      </Link>
                      <Link
                        href="/publish"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Plus size={16} />
                        Publicar coche
                      </Link>
                      <Link
                        href="/buy-points"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Coins size={16} />
                        Comprar puntos
                      </Link>
                      <hr className="my-1" />
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
                          signOut({ callbackUrl: '/' })
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full"
                      >
                        <LogOut size={16} />
                        Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">Iniciar sesión</Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Registrarse</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-2">
          <Link
            href="/search"
            className="block py-2 text-gray-700 font-medium"
            onClick={() => setMobileOpen(false)}
          >
            Buscar coche
          </Link>
          <Link
            href="/publish"
            className="block py-2 text-gray-700 font-medium"
            onClick={() => setMobileOpen(false)}
          >
            Publicar mi coche
          </Link>
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="block py-2 text-gray-700 font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Mi Panel
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="block py-2 text-red-600 font-medium"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/auth/login" className="flex-1">
                <Button variant="outline" className="w-full">Iniciar sesión</Button>
              </Link>
              <Link href="/auth/register" className="flex-1">
                <Button className="w-full">Registrarse</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
