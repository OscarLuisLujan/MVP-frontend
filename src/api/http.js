import axios from 'axios'
import router from '../router'
import { getActivePinia } from 'pinia'
import { useAuthStore } from '../stores/auth'

// Centraliza la URL base del backend. En producción, definir
// VITE_API_BASE_URL en el entorno de build.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '')

const http = axios.create({
  baseURL: API_BASE_URL,
})

// Interceptor de solicitud: añade el token JWT si existe.
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de respuesta: normaliza el formato de error y gestiona 401.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data

    if (status === 401) {
      if (getActivePinia()) useAuthStore().cerrarSesion()
      localStorage.removeItem('cc_token')
      localStorage.removeItem('cc_usuario')
      if (router.currentRoute.value.name !== 'login' && !error.config?.url?.includes('/auth/login')) {
        router.push({ name: 'login', query: { expirada: '1' } })
      }
    }

    const normalizado = {
      status,
      mensaje: data?.error || 'No se pudo completar la operación. Inténtalo de nuevo.',
      codigo: data?.codigo || null,
      detalles: data?.detalles || [],
      requestId: data?.requestId || null,
    }
    return Promise.reject(normalizado)
  }
)

// Construye la URL pública de un archivo servido en /uploads/.
export function urlArchivo(rutaRelativa) {
  if (!rutaRelativa) return null
  if (/^https?:\/\//.test(rutaRelativa)) return rutaRelativa
  const normalizada = String(rutaRelativa).replace(/\\/g, '/')
  const indice = normalizada.lastIndexOf('/uploads/')
  const limpio = (indice >= 0 ? normalizada.slice(indice) : normalizada).replace(/^\/+/, '')
  return `${SERVER_ORIGIN}/${limpio}`
}

export default http
