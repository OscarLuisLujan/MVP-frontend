import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  // --- Portal público ---
  { path: '/', name: 'inicio', component: () => import('../views/publico/Catalogo.vue') },
  { path: '/paquetes/:id', name: 'paquete-detalle', component: () => import('../views/publico/PaqueteDetalle.vue'), props: true },
  { path: '/soporte', name: 'soporte', component: () => import('../views/publico/Soporte.vue') },
  { path: '/ingresar', name: 'login', component: () => import('../views/publico/Login.vue'), meta: { soloInvitado: true } },
  { path: '/registro', name: 'registro', component: () => import('../views/publico/Registro.vue'), meta: { soloInvitado: true } },

  // --- Panel del viajero ---
  {
    path: '/mi-cuenta',
    meta: { requiereRol: ['viajero', 'empresa', 'superadmin'] },
    children: [
      { path: '', name: 'perfil', component: () => import('../views/viajero/Perfil.vue') },
    ],
  },
  {
    path: '/reservas',
    meta: { requiereRol: ['viajero'] },
    children: [
      { path: '', name: 'mis-reservas', component: () => import('../views/viajero/MisReservas.vue') },
      { path: 'nueva/:idSalida', name: 'reserva-nueva', component: () => import('../views/viajero/ReservaNueva.vue'), props: true },
      { path: ':id', name: 'reserva-detalle', component: () => import('../views/viajero/ReservaDetalle.vue'), props: true },
    ],
  },

  // --- Panel de empresa ---
  {
    path: '/empresa',
    meta: { requiereRol: ['empresa', 'superadmin'] },
    children: [
      { path: '', name: 'empresa-resumen', component: () => import('../views/empresa/Resumen.vue'), meta: { requiereRol: ['empresa'] } },
      { path: 'paquetes', name: 'empresa-paquetes', component: () => import('../views/empresa/Paquetes.vue') },
      { path: 'paquetes/nuevo', name: 'empresa-paquete-nuevo', component: () => import('../views/empresa/PaqueteFormulario.vue') },
      { path: 'paquetes/:id', name: 'empresa-paquete-editar', component: () => import('../views/empresa/PaqueteFormulario.vue'), props: true },
      { path: 'paquetes/:id/salidas', name: 'empresa-salidas', component: () => import('../views/empresa/Salidas.vue'), props: true },
      { path: 'reservas', name: 'empresa-reservas', component: () => import('../views/empresa/Reservas.vue') },
    ],
  },

  // --- Panel superadmin ---
  {
    path: '/admin',
    meta: { requiereRol: ['superadmin'] },
    children: [
      { path: '', name: 'admin-resumen', component: () => import('../views/admin/Resumen.vue') },
      { path: 'empresas', name: 'admin-empresas', component: () => import('../views/admin/Empresas.vue') },
      { path: 'paquetes-pendientes', name: 'admin-paquetes-pendientes', component: () => import('../views/admin/PaquetesPendientes.vue') },
      { path: 'reservas', name: 'admin-reservas', component: () => import('../views/admin/Reservas.vue') },
      { path: 'catalogos', name: 'admin-catalogos', component: () => import('../views/admin/Catalogos.vue') },
      { path: 'liquidaciones', name: 'admin-liquidaciones', component: () => import('../views/admin/Liquidaciones.vue') },
      { path: 'soporte', name: 'admin-soporte', component: () => import('../views/admin/SoporteAdmin.vue') },
      { path: 'pagos', name: 'admin-pagos', component: () => import('../views/admin/Pagos.vue') },
      { path: 'usuarios', name: 'admin-usuarios', component: () => import('../views/admin/Usuarios.vue') },
    ],
  },

  { path: '/:pathMatch(.*)*', name: 'no-encontrado', component: () => import('../views/publico/NoEncontrado.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

let sesionVerificada = false
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!sesionVerificada && auth.token) {
    sesionVerificada = true
    try { await auth.refrescarPerfil() } catch (e) { if (e.status === 401 || e.status === 403) auth.cerrarSesion(); else sesionVerificada = false }
  }

  if (to.meta.soloInvitado && auth.autenticado) {
    return { name: 'inicio' }
  }

  if (to.meta.requiereRol) {
    if (!auth.autenticado) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (!to.meta.requiereRol.includes(auth.rol)) {
      return { name: 'inicio' }
    }
  }

  return true
})

export default router
