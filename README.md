# ConectaComunidad — Frontend (Vue 3)

Frontend construido contra el backend descrito en el informe técnico
(`/api/v1`, Node + Express + PostgreSQL + JWT). Cubre los tres roles:
`viajero`, `empresa` y `superadmin`.

## Cómo ejecutarlo

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Copia `.env.example` a `.env` y ajusta la URL del backend si no corre en
   `http://localhost:3000`:
   ```bash
   cp .env.example .env
   ```
3. Corre el backend del MVP por separado (`npm run migrate && npm run seed && npm run dev`,
   según el informe técnico) para que esté disponible en la URL configurada.
4. Levanta el frontend en modo desarrollo:
   ```bash
   npm run dev
   ```
5. Para producción:
   ```bash
   npm run build
   npm run preview   # sirve dist/ localmente para verificar
   ```

## Conexión con el backend

- Toda la configuración de conexión vive en `src/api/http.js`, que lee
  `VITE_API_BASE_URL` (por defecto `http://localhost:3000/api/v1`).
- El token JWT se guarda en `localStorage` (`cc_token`) y se añade
  automáticamente a cada solicitud mediante un interceptor de Axios.
- Un `401` cierra la sesión local y redirige a `/ingresar`.
- Los archivos (comprobantes, imágenes de paquete) se suben con
  `FormData`, sin fijar `Content-Type` manualmente, tal como indica el
  informe. Las imágenes y comprobantes se muestran usando
  `urlArchivo()` (en `src/api/http.js`), que arma la URL pública bajo
  `/uploads/` a partir de la ruta relativa que devuelve la API.

## Estructura

```
src/
  api/        Un módulo por recurso del backend (auth, paquetes, salidas,
              catalogos, reservas, pagos, organizacion) + cliente http.js
  stores/     Pinia: sesión y usuario autenticado (auth.js)
  router/     Rutas y guard de autenticación/roles
  views/
    publico/  Catálogo, ficha de paquete, login, registro, soporte
    viajero/  Perfil, reservar, mis reservas, detalle con pago/cancelación
    empresa/  Paquetes propios, formulario de paquete, salidas, reservas
    admin/    Resumen, empresas, aprobaciones, reservas, pagos, usuarios
  styles/     Sistema de diseño (tokens.css): paleta, tipografía, componentes base
```

## Decisiones que reflejan las reglas de negocio del informe

- El frontend **no calcula** precio total, anticipo ni comisión: siempre
  muestra lo que devuelve el backend.
- Los estados de reserva/pago/paquete se muestran con etiquetas legibles
  pero se conservan y envían con el valor exacto del backend.
- No existen en la interfaz acciones para crear/eliminar participantes
  por separado, ni para reabrir reservas `cancelada`/`anulada`, porque
  esas rutas no existen en el backend.
- Los listados paginados usan `{ items, total, page, limit }` y el
  componente `Paginador.vue`.

## Qué falta por construir

Esta primera entrega cubre la secuencia de desarrollo recomendada en el
informe (sec. 12) hasta el panel de superadmin con sus flujos principales.
Quedan como siguientes pasos razonables, sobre la misma arquitectura:
horarios de actividades por salida (API ya lista en `api/catalogos.js`),
liquidaciones (API ya lista en `api/organizacion.js`), observaciones/valoraciones
del viajero, y administración de catálogos (departamentos/municipios/actividades/servicios)
desde el panel superadmin.
