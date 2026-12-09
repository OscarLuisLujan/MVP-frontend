<script setup>
import { RouterView, RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

function salir() {
  auth.cerrarSesion()
  router.push({ name: 'inicio' })
}
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="container site-header__inner">
        <RouterLink to="/" class="marca">
          <span class="marca__linea" aria-hidden="true"></span>
          ConectaComunidad
        </RouterLink>

        <nav class="nav-principal" aria-label="Navegación principal">
          <RouterLink to="/" class="nav-link">Paquetes</RouterLink>
          <RouterLink to="/soporte" class="nav-link">Soporte</RouterLink>

          <template v-if="auth.autenticado">
            <RouterLink v-if="auth.esViajero" to="/reservas" class="nav-link">Mis reservas</RouterLink>
            <RouterLink v-if="auth.esEmpresa" to="/empresa/paquetes" class="nav-link">Mi empresa</RouterLink>
            <RouterLink v-if="auth.esSuperadmin" to="/admin" class="nav-link">Administración</RouterLink>
            <RouterLink to="/mi-cuenta" class="nav-link nav-link--cuenta">{{ auth.usuario.nombres }}</RouterLink>
            <button class="btn btn-quiet" @click="salir">Salir</button>
          </template>
          <template v-else>
            <RouterLink to="/ingresar" class="nav-link">Ingresar</RouterLink>
            <RouterLink to="/registro" class="btn btn-primary btn-nav">Crear cuenta</RouterLink>
          </template>
        </nav>
      </div>
    </header>

    <main>
      <div v-if="route.meta.requiereRol && auth.autenticado" class="workspace-nav" :class="auth.rol">
        <div class="container workspace-inner">
          <strong>{{ auth.esEmpresa ? 'Panel de empresa' : auth.esSuperadmin ? 'Administración' : 'Área del viajero' }}</strong>
          <nav aria-label="Menú del panel">
            <template v-if="auth.esEmpresa"><RouterLink to="/empresa/paquetes">Mis paquetes</RouterLink><RouterLink to="/empresa/reservas">Reservas recibidas</RouterLink></template>
            <template v-else-if="auth.esSuperadmin"><RouterLink to="/admin">Resumen</RouterLink><RouterLink to="/admin/empresas">Empresas</RouterLink><RouterLink to="/admin/paquetes-pendientes">Aprobaciones</RouterLink><RouterLink to="/admin/reservas">Reservas</RouterLink><RouterLink to="/admin/pagos">Pagos</RouterLink><RouterLink to="/admin/liquidaciones">Liquidaciones</RouterLink><RouterLink to="/admin/catalogos">Catálogos</RouterLink><RouterLink to="/admin/soporte">Soporte</RouterLink><RouterLink to="/admin/usuarios">Usuarios</RouterLink></template>
            <template v-else><RouterLink to="/">Explorar destinos</RouterLink><RouterLink to="/reservas">Mis viajes</RouterLink></template>
            <RouterLink to="/mi-cuenta">Mi perfil</RouterLink>
          </nav>
        </div>
      </div>
      <RouterView />
    </main>

    <footer class="site-footer">
      <div class="container site-footer__inner">
        <p>ConectaComunidad conecta viajeros con operadores de turismo comunitario en Bolivia.</p>
        <RouterLink to="/soporte">Contacto y soporte</RouterLink>
      </div>
    </footer>
  </div>
</template>

<style>
.app-shell { min-height: 100vh; display: flex; flex-direction: column; }
main { flex: 1; }

.site-header {
  border-bottom: 1px solid var(--color-line);
  background: var(--color-surface);
  position: sticky;
  top: 0;
  z-index: 10;
}
.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 72px;
}

.marca {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.25rem;
  color: var(--color-ink);
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 10px;
}
.marca__linea {
  width: 22px;
  height: 3px;
  background: var(--color-carmin);
  border-radius: 2px;
}

.nav-principal {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}
.nav-link {
  color: var(--color-ink-soft);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
}
.nav-link.router-link-exact-active { color: var(--color-carmin-deep); }
.btn-nav { padding: 8px 16px; }

.site-footer {
  border-top: 1px solid var(--color-line);
  margin-top: 64px;
  padding: 28px 0;
  color: var(--color-ink-soft);
  font-size: 0.92rem;
}
.site-footer__inner { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.site-footer a { color: var(--color-ink-soft); }

@media (max-width: 720px) {
  .site-header__inner { height: auto; padding: 14px 24px; flex-wrap: wrap; }
  .nav-principal { gap: 14px; }
}
.workspace-nav { background: #e4eee5; border-bottom: 1px solid var(--color-line); }
.workspace-nav.empresa { background: #f1e5d1; }
.workspace-nav.superadmin { background: #243b40; color: #fff; }
.workspace-inner { padding-block: 14px; display: flex; align-items: baseline; gap: 24px; flex-wrap: wrap; }
.workspace-inner nav { display: flex; flex-wrap: wrap; gap: 8px 20px; }
.workspace-inner a { color: inherit; text-decoration: none; font-size: .92rem; padding-block: 5px; }
.workspace-inner a.router-link-exact-active { font-weight: 700; text-decoration: underline; text-underline-offset: 6px; }
</style>
