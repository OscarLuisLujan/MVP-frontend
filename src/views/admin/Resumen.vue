<script setup>
import { RouterLink } from 'vue-router'

const accesos = [
  { to: 'admin-empresas', titulo: 'Empresas', texto: 'Crear, verificar y suspender operadores.' },
  { to: 'admin-paquetes-pendientes', titulo: 'Paquetes pendientes', texto: 'Aprobar o rechazar fichas enviadas a revisión.' },
  { to: 'admin-reservas', titulo: 'Reservas', texto: 'Consultar y administrar todas las reservas.' },
  { to: 'admin-pagos', titulo: 'Pagos', texto: 'Verificar comprobantes y registrar reembolsos.' },
  { to: 'admin-usuarios', titulo: 'Usuarios', texto: 'Buscar, bloquear y restablecer contraseñas.' },
]
</script>

<template>
  <div class="container admin-resumen">
    <h1>Administración</h1>
    <div class="admin-resumen__grilla">
      <RouterLink v-for="a in accesos" :key="a.to" :to="{ name: a.to }" class="card admin-resumen__tarjeta">
        <h2>{{ a.titulo }}</h2>
        <p>{{ a.texto }}</p>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.admin-resumen { padding: 40px 0 64px; }
.admin-resumen__grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; margin-top: 24px; }
.admin-resumen__tarjeta { padding: 22px; text-decoration: none; color: inherit; }
.admin-resumen__tarjeta h2 { font-size: 1.1rem; margin-bottom: 8px; }
.admin-resumen__tarjeta p { margin: 0; color: var(--color-ink-soft); font-size: 0.92rem; }
</style>
