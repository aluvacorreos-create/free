# Aluva — PRD

## Problema original
El cliente tenía una landing funcional para Aluva (aberturas de PVC/aluminio, vidriería, revestimientos) y pidió:
1. Hacerla más visual usando 4 fotos de casas reales (provistas).
2. Agregar un **simulador interactivo de aberturas** donde el usuario sube una foto de su casa y superpone una ventana/puerta configurable (tipo, color de perfil, vidrio).
3. Estilo más minimalista, moderno y "pro" con buenas animaciones.
4. La cotización **no** es automática: solo se captura el lead.

## Stack
- Backend: FastAPI + MongoDB (Motor)
- Frontend: React 19 + React Router 7 + CSS custom (Sora/Manrope fonts)
- No 3rd-party integrations.

## Arquitectura
- `/` → `Landing.jsx` con hero slideshow, servicios con fotos, simulador, galería, formularios de contacto, footer.
- `/login` → `Login.jsx` (placeholder staff, sin auth real aún).
- Componentes: `SimuladorAberturas.jsx`, `AberturaSVG.jsx`, `Reveal.jsx`.
- Hooks: `useScrollReveal`, `useScrollProgress`, `useMousePos`.
- Backend endpoints:
  - `POST /api/solicitudes` (multipart/form-data) → guarda lead en MongoDB (estado='nueva').
  - `GET /api/solicitudes` → lista leads (uso staff).

## Implementado (15-may-2026)
- Backend `/api/solicitudes` POST/GET con FormData (nombre, telefono, email, tipo_documento, dni, tipo_trabajo, descripcion, direccion, localidad, simulador_config).
- Landing modernizada: hero con slideshow de 4 fotos + Ken Burns, navegación glassmorphism, marquee inferior, headline tipográfico potente.
- Sección Servicios con cards-foto hover.
- Sección Stats (años, obras, a medida, 24h).
- **Simulador de aberturas**: dropzone, overlay SVG arrastrable + redimensionable, 5 tipos, 6 colores de perfil, 4 tipos de vidrio, descarga de simulación PNG, botón "Pedir presupuesto" que pre-llena el form con la configuración.
- Galería "Trabajos" tipo masonry asimétrico con zoom hover.
- Formularios presupuesto + visita técnica con mapeo desde simulador → tipo_trabajo válido.
- Pantalla de éxito personalizada.
- Logo SVG (`/brand/logo.svg`, `/brand/logo-dark.svg`).
- Página Login placeholder (`/login`).
- Animaciones modernas vía IntersectionObserver hooks + CSS reveal/mask.

## Validación
- Backend: 5/5 tests pytest passing.
- Frontend: flow end-to-end Simulador → Pedir presupuesto → Submit → form-success verificado por testing agent + screenshot.

## Backlog / Next
- P1: Página de admin para listar `/api/solicitudes` (staff login real con JWT).
- P1: Notificación por email cuando llega una solicitud (SendGrid/Resend).
- P2: Galería con lightbox y descripciones largas.
- P2: Permitir que la simulación descargada incluya watermark sutil "aluva.com.ar".
- P2: Comparador antes/después con slider sobre las fotos del catálogo.
- P2: Versión mobile review/optimizaciones del simulador (touch-resize handle más grande).
- P3: SEO meta tags por sección + sitemap.
