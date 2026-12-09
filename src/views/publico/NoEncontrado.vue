<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="container no-encontrado">
    <h1>Página no encontrada</h1>
    <p>No existe contenido en esta dirección.</p>
    <RouterLink to="/" class="btn btn-primary">Volver al catálogo</RouterLink>
  </div>
</template>

<style scoped>
.no-encontrado { padding: 96px 24px; text-align: center; }
.no-encontrado p { margin: 12px auto 28px; }
</style>
