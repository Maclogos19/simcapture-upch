# Plan de Implementación: SimCapture UPCH v2.0
## Dotar de backend, APIs y funcionalidades de SIGOS manteniendo estética mobile-first

---

## 1. Visión General

**Objetivo**: Transformar `simcapture-upch` de un prototipo estático (mockup) en una aplicación móvil productiva, conectada a la misma base de datos y lógica de negocio de `sigos-client`, pero manteniendo su estética nativa mobile-first: paleta azul marino + ámbar, navegación inferior tipo app, y flujos optimizados para el instructor/estudiante en sala de simulación.

**Relación con SIGOS**: SimCapture UPCH no reemplaza a SIGOS; es su **contraparte móvil**. Comparte:
- Base de datos PostgreSQL (mismo schema Prisma)
- Autenticación y usuarios
- Reservas, ambientes, guías y escenarios
- Notificaciones

Pero añade capacidades exclusivas de captura y evaluación de simulaciones.

---

## 2. Análisis de Brecha (Gap Analysis)

| Capacidad | SIGOS Client (hoy) | SimCapture UPCH (hoy) | Objetivo |
|-----------|-------------------|----------------------|----------|
| Framework | Next.js 16 App Router | React 19 + Vite | Next.js 16 App Router |
| Backend | 45+ APIs REST propias | Ninguno | Consumir APIs compartidas + APIs propias |
| Base de datos | PostgreSQL + Prisma | Ninguna | Mismo PostgreSQL, schema extendido |
| Auth | Supabase + NextAuth | Ninguna | Supabase + NextAuth (sesiones compartidas) |
| Diseño | Desktop dashboard, sidebar granate | Mobile mockup, bottom nav azul | Mobile-first real, bottom nav, azul marino + ámbar |
| Reservas | CRUD completo desktop | Mock estático | Ver mis simulaciones, iniciar sesión, checklist |
| Grabación | No existe | Mock de botón | Integración con cámara/dispositivo + metadatos |
| Notificaciones | Pull API, header dropdown | Banner estático | Sistema real de notificaciones push + in-app |
| Offline | No | No | Soporte offline básico para checklist y formularios |

---

## 3. Arquitectura Objetivo

### 3.1 Opción recomendada: App Next.js independiente, mismo monorepo

Reconstruir `simcapture-upch` como una aplicación **Next.js 16** dentro del workspace de SIGOS. Esto permite:

```
SIGOS/
├── sigos-client/          # Admin desktop (ya existe)
│   ├── app/api/           # APIs compartidas
│   ├── prisma/schema.prisma
│   └── ...
├── simcapture-upch/       # App móvil (reconstrucción)
│   ├── app/
│   │   ├── (mobile)/      # Grupo de rutas mobile
│   │   │   ├── page.tsx   # Home: Mis Simulaciones
│   │   │   ├── reservas/
│   │   │   ├── sesion/[id]/
│   │   │   ├── grabacion/
│   │   │   ├── historial/
│   │   │   └── perfil/
│   │   ├── api/           # APIs exclusivas de SimCapture (grabaciones, evaluaciones)
│   │   └── layout.tsx     # Mobile shell (bottom nav, safe areas)
│   ├── prisma/
│   │   └── schema.prisma  # Extensión del schema de SIGOS
│   ├── lib/
│   │   ├── prisma.ts      # Cliente Prisma (compartido o symlink)
│   │   ├── supabase/      # Auth compartido
│   │   └── camera/        # Abstracción de acceso a cámara
│   └── components/
│       ├── ui/            # Design system mobile
│       └── features/      # Componentes por módulo
```

### 3.2 Estrategia de APIs

| Tipo | Fuente | Ejemplos |
|------|--------|----------|
| **APIs compartidas** (reutilizar de sigos-client) | Proxy o import directo | `/api/reservas`, `/api/auth/login`, `/api/notifications`, `/api/guides` |
| **APIs exclusivas SimCapture** | Nuevas en simcapture-upch | `/api/recordings`, `/api/evaluations`, `/api/session-checklists`, `/api/live-notes` |

> **Nota técnica**: Si ambas apps corren en el mismo servidor (diferentes subdominios o paths), las APIs de `sigos-client` pueden ser consumidas internamente sin CORS. Si son desplegues separados, se usará un `API_BASE_URL` compartido.

---

## 4. Modelo de Datos: Extensión del Schema Prisma

Se parte del schema existente de SIGOS y se extiende con tablas exclusivas de SimCapture.

### 4.1 Tablas existentes a reutilizar (sin cambios)

```prisma
// Ya en sigos-client
model Usuario { /* ... */ }
model Reserva { /* ... */ }
model Ambiente { /* ... */ }
model Guia { /* ... */ }
model Escenario { /* ... */ }
model Notificacion { /* ... */ }
model ItemMaestro { /* ... */ }
```

### 4.2 Nuevas tablas para SimCapture

```prisma
model Grabacion {
  id              String   @id @default(uuid())
  reservaId       String
  iniciadaPorId   String   // Usuario que inició la grabación
  
  // Metadatos de captura
  deviceType      String   // CAMERA, SCREEN, AUDIO
  fileUrl         String?  // URL del archivo en storage (Supabase S3)
  fileSize        Int?     // bytes
  durationSeconds Int?     // Duración calculada al finalizar
  
  // Estado
  estado          String   @default("GRABANDO") // GRABANDO, FINALIZADA, ERROR, PROCESANDO
  
  // Notas en vivo (transcripción o comentarios del instructor)
  notasJson       String?  @db.Text() // Array de {timestamp, note, authorId}
  
  // Marcadores de tiempo (checkpoints durante la simulación)
  marcadoresJson  String?  @db.Text() // Array de {timestamp, label, color}
  
  // Relaciones
  reserva         Reserva  @relation(fields: [reservaId], references: [id])
  iniciadaPor     Usuario  @relation(fields: [iniciadaPorId], references: [id])
  
  fechaInicio     DateTime @default(now())
  fechaFin        DateTime?
  fechaActualizacion DateTime @updatedAt
  
  @@index([reservaId])
  @@index([iniciadaPorId])
  @@index([estado])
}

model EvaluacionSesion {
  id              String   @id @default(uuid())
  reservaId       String   @unique
  evaluadorId     String   // Quién evalúa (instructor)
  
  // Evaluación estructurada (rúbrica)
  rubricaJson     String   @db.Text() // {criterios: [{nombre, peso, puntaje, comentario}]}
  puntajeTotal    Float?
  puntajeMaximo   Float?
  
  // Comentarios generales
  comentarioGeneral String? @db.Text()
  
  // Estado
  estado          String   @default("BORRADOR") // BORRADOR, COMPLETADA
  
  reserva         Reserva  @relation(fields: [reservaId], references: [id])
  evaluador       Usuario  @relation(fields: [evaluadorId], references: [id])
  
  fechaCreacion   DateTime @default(now())
  fechaActualizacion DateTime @updatedAt
}

model ChecklistPreSesion {
  id              String   @id @default(uuid())
  reservaId       String   @unique
  completadoPorId String?
  
  // Items del checklist (diferente por tipo de simulación)
  itemsJson       String   @db.Text() // [{id, label, checked, category, required}]
  
  // Verificación general
  todosListos     Boolean  @default(false)
  comentarios     String?  @db.Text()
  
  reserva         Reserva  @relation(fields: [reservaId], references: [id])
  completadoPor   Usuario? @relation(fields: [completadoPorId], references: [id])
  
  fechaCompletado DateTime?
  fechaActualizacion DateTime @updatedAt
}
```

---

## 5. APIs Requeridas

### 5.1 APIs compartidas (reutilizar/extender de SIGOS)

| Endpoint | Método | Uso en SimCapture |
|----------|--------|-------------------|
| `/api/auth/login` | POST | Login con correo institucional |
| `/api/auth/logout` | POST | Cerrar sesión |
| `/api/reservas` | GET | Lista "Mis Simulaciones" con filtro `mine=true` |
| `/api/reservas/[id]` | GET | Detalle de sesión antes de iniciar |
| `/api/reservas/[id]` | PATCH | Actualizar estado (INICIADA, FINALIZADA) |
| `/api/notifications` | GET | Badge de notificaciones en bottom nav |
| `/api/notifications/[id]/read` | PATCH | Marcar como leída |
| `/api/guides/[id]` | GET | Ver guía asignada a la simulación |
| `/api/environments` | GET | Info del ambiente (aula, piso, equipamiento) |
| `/api/prestamos` | GET/POST | Si se prestan simuladores para la sesión |

### 5.2 APIs exclusivas de SimCapture (nuevas)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/recordings` | POST | Iniciar registro de grabación (metadatos) |
| `/api/recordings/[id]/finalize` | PATCH | Finalizar grabación, duración, URL |
| `/api/recordings/[id]/marker` | POST | Agregar marcador de tiempo en vivo |
| `/api/recordings/[id]/note` | POST | Agregar nota sincronizada con timestamp |
| `/api/evaluations` | POST | Crear evaluación de sesión |
| `/api/evaluations/[id]` | PATCH | Guardar/completar rúbrica |
| `/api/checklists` | POST | Crear checklist pre-sesión |
| `/api/checklists/[id]` | PATCH | Completar ítems del checklist |
| `/api/live-status/[reservaId]` | GET | Estado en tiempo real de la sesión (si está grabando, quién, etc.) |

---

## 6. Sistema de Diseño: Mobile-First Nativo

**Mandato**: Todas las pantallas deben mantener y refinar la estética actual de SimCapture UPCH (azul marino `#032B5B` + ámbar `#FFB800`). No usar la estética desktop granate de SIGOS.

### 6.1 Tokens de diseño

```css
:root {
  /* Primarios */
  --sc-primary: #032B5B;         /* Azul marino institucional */
  --sc-primary-light: #0a3d7a;
  --sc-accent: #FFB800;          /* Ámbar / Dorado */
  --sc-accent-hover: #e6a600;
  
  /* Superficies */
  --sc-bg: #f8fafc;              /* Fondo general slate-50 */
  --sc-surface: #ffffff;         /* Tarjetas */
  --sc-surface-elevated: #ffffff;
  
  /* Semánticos */
  --sc-danger: #D32F2F;          /* Rojo calendario/fecha */
  --sc-success: #2E7D32;
  --sc-warning: #F9A825;
  
  /* Texto */
  --sc-text-primary: #1e293b;    /* slate-800 */
  --sc-text-secondary: #64748b;  /* slate-500 */
  --sc-text-inverse: #ffffff;
  
  /* Layout mobile */
  --sc-max-width: 448px;         /* Max ancho tipo móvil grande */
  --sc-bottom-nav-height: 72px;
  --sc-safe-top: env(safe-area-inset-top);
  --sc-safe-bottom: env(safe-area-inset-bottom);
  
  /* Radii */
  --sc-radius-sm: 12px;
  --sc-radius-md: 16px;
  --sc-radius-lg: 20px;
  --sc-radius-xl: 24px;
  
  /* Sombras */
  --sc-shadow-card: 0 1px 3px rgba(3, 43, 91, 0.06), 0 4px 12px rgba(3, 43, 91, 0.04);
  --sc-shadow-hero: 0 8px 32px rgba(3, 43, 91, 0.18);
  --sc-shadow-float: 0 -4px 20px rgba(0, 0, 0, 0.03);
}
```

### 6.2 Componentes base del design system

```
components/
├── ui/
│   ├── ScContainer.tsx       # Wrapper max-w-md mx-auto con borders simulando teléfono
│   ├── ScHeader.tsx          # Header azul marino con safe-area, logo, título
│   ├── ScBottomNav.tsx       # Navegación inferior (4 tabs)
│   ├── ScCard.tsx            # Surface blanca, radius-2xl, shadow-sm
│   ├── ScHeroCard.tsx        # Fondo azul marino, texto blanco, botón ámbar
│   ├── ScDateTile.tsx        # Bloque de fecha tipo calendario (rojo + blanco)
│   ├── ScSessionCard.tsx     # Item de lista de simulación
│   ├── ScActionButton.tsx    # Botón ámbar grande, full-width, rounded-xl
│   ├── ScIconButton.tsx      # Botón circular con icono (video, config)
│   ├── ScBadge.tsx           # Badge de estado (Reserva, Confirmada, etc.)
│   ├── ScEmptyState.tsx      # Ilustración + texto cuando no hay datos
│   └── ScSkeletonList.tsx    # 3 skeleton cards para estados de carga
└── features/
    ├── recording/
    │   ├── RecordingOverlay.tsx   # UI flotante durante grabación (timer, stop)
    │   ├── MarkerButton.tsx       # Botón rápido para marcar evento
    │   └── LiveNoteInput.tsx      # Input rápido de notas sincronizadas
    ├── session/
    │   ├── SessionHero.tsx        # Header de sesión con datos clave
    │   ├── SessionChecklist.tsx   # Lista de verificación tipo checkbox
    │   └── SessionResources.tsx   # Simuladores y materiales asignados
    └── evaluation/
        ├── RubricSlider.tsx       # Control de puntuación tipo slider
        └── EvaluationSummary.tsx  # Resumen final con puntaje
```

### 6.3 Navegación móvil

**Bottom Navigation** (4 tabs fijos):
1. **Simulación** (icono Video) — Home con próxima sesión + lista
2. **Reservas** (icono Calendar) — Calendario semanal + lista filtrable
3. **Historial** (icono Clock) — Sesiones pasadas con grabaciones y evaluaciones
4. **Perfil** (icono User) — Datos del usuario, notificaciones, configuración

**Stacks internos** (navegación por push):
- Simulación → Detalle de Reserva → Checklist Pre-sesión → Grabación en vivo → Evaluación
- Reservas → Detalle de fecha → Lista de sesiones del día
- Historial → Detalle de sesión pasada → Reproducir grabación → Ver evaluación

---

## 7. Mapa de Pantallas y Flujos

### 7.1 Flujo de autenticación

```
┌─────────────────┐     ┌─────────────────┐
│   Splash / Logo │────▶│  Login Screen   │
│   (animado)     │     │  - Email        │
└─────────────────┘     │  - Password     │
                        │  - Quick creds  │
                        └─────────────────┘
```

**Estética**: Fondo azul marino `#032B5B`, logo UPCH centrado, inputs blancos con `rounded-2xl`, botón ámbar `#FFB800` para "Entrar".

### 7.2 Home — Mis Simulaciones

Basado en el mockup actual pero con datos reales de `/api/reservas?mine=true&estado=PROGRAMADA,CONFIRMADA`.

```
┌─────────────────────────────┐
│ [Header azul] Simulación UPCH│
├─────────────────────────────┤
│ Mis Simulaciones    [⚙️]    │
│                             │
│ ┌─────────────────────────┐ │
│ │ 🎯 PRÓXIMA SESIÓN       │ │  ← HeroCard (fondo azul marino)
│ │ CÓDIGO AZUL PEDIÁTRICO  │ │
│ │ 📅 Mié, 15 Nov 09:00    │ │
│ │ 📍 Aula 104 - Maniquí   │ │
│ │                         │ │
│ │ [🎥 Iniciar Grabación]  │ │  ← Botón ámbar (solo si estado=CONFIRMADA)
│ └─────────────────────────┘ │
│                             │
│ Simulaciones Pendientes     │
│                             │
│ ┌────┬────────────────┬───┐ │
│ │[Nov│Evaluación Vía  │[🎥│ │  ← SessionCard
│ │ 16]│Aérea           │[R]│ │
│ │14:00│ ⏱ Moderación  │   │ │
│ └────┴────────────────┴───┘ │
│                             │
│ ┌────┬────────────────┬───┐ │
│ │[Nov│Simulación Paro │[🎥│ │
│ │ 17]│Cardíaco        │[R]│ │
│ └────┴────────────────┴───┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ 🔔 Notificaciones       │ │  ← NotificationBanner
│ │ Nueva simulación programada│ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ [🎥] [📅] [🕐] [👤]        │  ← BottomNav
└─────────────────────────────┘
```

### 7.3 Flujo de Sesión en Vivo

```
Reserva Confirmada
       │
       ▼
┌─────────────────┐
│ Checklist Pre-  │  ← Lista de verificación
│ Sesión          │     (equipos listos, maniquí preparado, etc.)
└─────────────────┘
       │ todosListos = true
       ▼
┌─────────────────┐
│ Pantalla de     │  ← Contador 3-2-1, instrucciones
│ Preparación     │
└─────────────────┘
       │
       ▼
┌─────────────────┐
│ Grabación en    │  ← Overlay flotante:
│ Vivo            │     - Timer grande
│                 │     - Botón [🔴 Stop]
│                 │     - Botones rápidos: [Marcador] [Nota]
│                 │     - Mini preview cámara
└─────────────────┘
       │
       ▼
┌─────────────────┐
│ Finalizar       │  ← Resumen: duración, marcadores, notas
│ Grabación       │     Opción: Re-ver, Evaluar, Cerrar
└─────────────────┘
       │
       ▼
┌─────────────────┐
│ Evaluación      │  ← Rúbrica por criterios
│ de Sesión       │     Comentarios generales
└─────────────────┘
```

### 7.4 Pantalla de Historial / Detalle

- Reproductor de grabación (URL desde Supabase Storage)
- Timeline con marcadores clickeables
- Evaluación completada (solo lectura para estudiantes, editable para instructores)
- Descargar guía PDF (`/api/guides/[id]/pdf`)

---

## 8. Fases de Implementación

### Fase 0: Fundamentos (Semana 1-2)
- [ ] Reconstruir `simcapture-upch` con Next.js 16 + App Router
- [ ] Configurar Tailwind con tokens de diseño SimCapture
- [ ] Instalar dependencias: Prisma, Supabase SSR, TanStack Query, Framer Motion, Lucide
- [ ] Crear `prisma/schema.prisma` extendido (tablas nuevas)
- [ ] Configurar conexión a la misma base de datos PostgreSQL
- [ ] Setup de auth: login con Supabase (compartir helpers de `sigos-client`)
- [ ] Crear `ScContainer`, `ScHeader`, `ScBottomNav`, `ScCard` base

### Fase 1: Autenticación y Home (Semana 3)
- [ ] Pantalla de Login mobile estilizada
- [ ] Protección de rutas con middleware
- [ ] Home con datos reales: consumir `GET /api/reservas?mine=true`
- [ ] HeroCard dinámico con próxima sesión
- [ ] Lista de simulaciones pendientes (SessionCard)
- [ ] NotificationBanner con datos reales
- [ ] Estados de carga (skeletons) y empty states

### Fase 2: Reservas y Detalle (Semana 4)
- [ ] Tab "Mis Reservas" con vista calendario + lista
- [ ] Filtros por estado y fecha
- [ ] Pantalla de detalle de reserva (guía, ambiente, recursos)
- [ ] Integración con datos de `/api/guides/[id]`
- [ ] Integración con datos de `/api/environments`

### Fase 3: Checklist y Grabación (Semana 5-6)
- [ ] Checklist pre-sesión (`POST/PATCH /api/checklists`)
- [ ] Flujo de iniciar grabación: crear registro en DB
- [ ] UI de grabación en vivo (overlay, timer)
- [ ] Sistema de marcadores de tiempo
- [ ] Notas sincronizadas con timestamp
- [ ] Finalizar grabación y subir metadatos
- [ ] Almacenamiento de archivo en Supabase Storage

### Fase 4: Evaluación y Historial (Semana 7)
- [ ] Formulario de evaluación con rúbrica (`POST /api/evaluations`)
- [ ] Tab "Historial" con sesiones pasadas
- [ ] Pantalla de detalle de sesión histórica
- [ ] Reproductor de grabación (URL pública)
- [ ] Visualización de evaluación completada

### Fase 5: Polish y Sincronización (Semana 8)
- [ ] Notificaciones push (OneSignal o Firebase) para recordatorios
- [ ] Sincronización de estado de reservas con SIGOS (webhooks o polling)
- [ ] Soporte offline básico para checklist (localStorage + sync)
- [ ] Animaciones de transición entre pantallas (Framer Motion)
- [ ] Testing en dispositivos reales (iOS Safari, Android Chrome)

---

## 9. Integración con SIGOS Client

### 9.1 Sincronización de estados

Cuando SimCapture cambia el estado de una reserva (de `CONFIRMADA` a `EN_SIMULACION` o `FINALIZADA`), SIGOS debe reflejarlo:

**Opción A: Webhook interno**
- SimCapture llama a `PATCH /api/reservas/[id]` (compartido) con el nuevo estado.
- SIGOS ya tiene la misma API, solo necesita reconocer los nuevos estados.

**Opción B: Estados nuevos en Reserva**
Extender el enum de estados de `Reserva`:
```prisma
estado String @default("PROGRAMADA")
// PROGRAMADA, CONFIRMADA, EN_SIMULACION, FINALIZADA, CANCELADA, REPROGRAMADA
```

### 9.2 APIs compartidas vs dedicadas

Para la primera versión, se recomienda:
1. Copiar/adaptar las APIs necesarias de `sigos-client/app/api` a `simcapture-upch/app/api`.
2. Ambas apps apuntan al mismo `DATABASE_URL`.
3. Usar el mismo `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

En el futuro, extraer las APIs a un paquete `@sigos/shared-api` o a un microservicio independiente.

---

## 10. Consideraciones Técnicas

### 10.1 Acceso a cámara en mobile web
- Usar `navigator.mediaDevices.getUserMedia()`
- Requerir HTTPS en producción
- Manejar permisos denegados gracefulmente
- Considerar PWA para acceso nativo-like

### 10.2 Rendimiento
- Usar React Query con `staleTime` apropiado para reservas
- Lazy loading de componentes de grabación (pesados)
- Optimistic UI para marcadores y notas

### 10.3 Seguridad
- Validar que el usuario autenticado sea el `solicitante` o `docente` asignado a la reserva antes de permitir grabar/evaluar
- Las URLs de grabación deben usar Signed URLs de Supabase Storage (temporales)
- No exponer datos de otros usuarios en las APIs móviles

### 10.4 Responsive
- Aunque es mobile-first, debe verse usable en tablet (iPad) para instructores
- Usar `sm:max-w-md mx-auto` para simular marco de teléfono en desktop, pero permitir fullscreen en tablets

---

## 11. Métricas de Éxito

| Métrica | Objetivo |
|---------|----------|
| Tiempo de login | < 2 segundos |
| Carga de Home | < 1.5 segundos (con datos reales) |
| Inicio de grabación | < 3 segundos desde tap |
| Checklist pre-sesión | Completable en < 60 segundos |
| Evaluación post-sesión | Completable en < 3 minutos |
| Uptime | 99.5% (mismo estándar que SIGOS) |

---

## 12. Próximos pasos inmediatos

1. **Crear el schema extendido** en `simcapture-upch/prisma/schema.prisma`
2. **Ejecutar `prisma migrate dev`** para aplicar tablas nuevas en la DB compartida
3. **Crear el layout base** mobile con `ScHeader`, `ScBottomNav` y safe-areas
4. **Migrar el mockup de login** a un formulario real conectado a Supabase
5. **Consumir la API de reservas** y renderizar el HeroCard dinámico

---

*Documento generado como plan maestro de implementación. Cada fase puede desglosarse en tickets/PRs individuales.*
