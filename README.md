# 🚗 SwapDrive — Trueque de coches entre particulares

Plataforma de economía de puntos peer-to-peer para intercambiar el uso de coches entre particulares en España.

## ✨ Características

- **Sistema de puntos**: Publica tu coche → gana puntos → úsalos para viajar
- **Categorías**: MICRO, COMPACT, SEDAN, SUV, LUXURY, VAN con puntos por día distintos
- **Reservas**: Flujo completo PENDING → CONFIRMED → ACTIVE → COMPLETED
- **Pagos**: Compra de puntos extra vía Stripe Checkout
- **Mapas**: Búsqueda con mapa interactivo Mapbox GL
- **Auth**: Email/password + Google OAuth con NextAuth.js
- **Reviews**: Sistema de valoraciones post-viaje (ventana 7 días)
- **Dashboard**: Panel completo para owners y guests

## 🚀 Stack Técnico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Estilos | Tailwind CSS |
| Base de datos | PostgreSQL + Prisma ORM v5 |
| Auth | NextAuth.js (JWT + Google OAuth) |
| Pagos | Stripe Checkout |
| Mapas | Mapbox GL JS |
| Deploy | Vercel + Railway |

## 📦 Instalación rápida

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local
# Edita .env.local con tus credenciales
```

### 3. Levantar PostgreSQL con Docker

```bash
docker run --name swapdrive-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=swapdrive \
  -p 5432:5432 -d postgres:16
```

Actualiza `DATABASE_URL` en `.env.local`:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/swapdrive"
```

### 4. Migrar y sembrar la base de datos

```bash
npm run db:push    # Aplica el schema
npm run db:seed    # Carga datos de prueba
```

### 5. Iniciar en desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

### Cuentas de prueba (tras seed)

| Email | Contraseña |
|-------|-----------|
| carlos@example.com | password123 |
| maria@example.com | password123 |

---

## 💰 Tabla de puntos

| Categoría | Pts/día | Precio/día |
|-----------|---------|-----------|
| MICRO | 10 | €5 |
| COMPACT | 15 | €7.50 |
| SEDAN | 20 | €10 |
| SUV | 25 | €12.50 |
| VAN | 30 | €15 |
| LUXURY | 40 | €20 |

**Precio de compra de puntos**: €0.50/punto

---

## 🔗 API Endpoints

```
POST /api/auth/register
GET  /api/cars?city=&startDate=&endDate=&category=&seats=
POST /api/cars
GET  /api/cars/[id]
PUT  /api/cars/[id]
GET  /api/cars/[id]/availability
POST /api/bookings
GET  /api/bookings?role=requester|owner
PUT  /api/bookings/[id]/confirm
PUT  /api/bookings/[id]/reject
PUT  /api/bookings/[id]/cancel
GET  /api/users/me/points
GET  /api/users/[id]/profile
POST /api/points/purchase
POST /api/webhooks/stripe
GET  /api/reviews?carId=|userId=
POST /api/reviews
```

---

## 🚀 Deploy en Vercel + Railway

1. Crea una BD PostgreSQL en [railway.app](https://railway.app)
2. Conecta el repo en [vercel.com](https://vercel.com) con las variables de `.env.example`
3. Configura el webhook de Stripe: `https://tu-dominio.com/api/webhooks/stripe`
