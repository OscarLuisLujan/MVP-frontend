import { defineStore } from 'pinia'
import * as authApi from '../api/auth'

function leerUsuarioGuardado() {
  try {
    const crudo = localStorage.getItem('cc_usuario')
    return crudo ? JSON.parse(crudo) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('cc_token') || null,
    usuario: leerUsuarioGuardado(),
    cargando: false,
  }),

  getters: {
    autenticado: (estado) => Boolean(estado.token),
    rol: (estado) => estado.usuario?.rol || null,
    esViajero: (estado) => estado.usuario?.rol === 'viajero',
    esEmpresa: (estado) => estado.usuario?.rol === 'empresa',
    esSuperadmin: (estado) => estado.usuario?.rol === 'superadmin',
    nombreCompleto: (estado) =>
      estado.usuario ? `${estado.usuario.nombres} ${estado.usuario.apellidos}` : '',
  },

  actions: {
    guardarSesion(token, usuario) {
      this.token = token
      this.usuario = usuario
      localStorage.setItem('cc_token', token)
      localStorage.setItem('cc_usuario', JSON.stringify(usuario))
    },

    async iniciarSesion(correo, password) {
      this.cargando = true
      try {
        const { token, usuario } = await authApi.login(correo, password)
        this.guardarSesion(token, usuario)
        return usuario
      } finally {
        this.cargando = false
      }
    },

    async registrar(datos) {
      this.cargando = true
      try {
        const { token, usuario } = await authApi.registrar(datos)
        this.guardarSesion(token, usuario)
        return usuario
      } finally {
        this.cargando = false
      }
    },

    async refrescarPerfil() {
      if (!this.token) return
      const usuario = await authApi.obtenerPerfil()
      this.usuario = usuario
      localStorage.setItem('cc_usuario', JSON.stringify(usuario))
    },

    cerrarSesion() {
      this.token = null
      this.usuario = null
      localStorage.removeItem('cc_token')
      localStorage.removeItem('cc_usuario')
    },
  },
})
