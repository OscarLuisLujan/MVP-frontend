<script setup>
import { ref, onMounted } from 'vue'
import { soporte } from '../../api/catalogos'
import AlertaError from '../../components/AlertaError.vue'

const contactos = ref([])
const error = ref(null)
const cargando = ref(true)

const etiquetasTipo = {
  telefono: 'Teléfono',
  correo: 'Correo',
  whatsapp: 'WhatsApp',
  direccion: 'Dirección',
  horario: 'Horario de atención',
  redes: 'Redes sociales',
}

onMounted(async () => {
  try {
    contactos.value = await soporte.listarActivos()
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <div class="container soporte">
    <h1>Soporte</h1>
    <p>Si tienes dudas sobre una reserva, un pago o un paquete, contáctanos por cualquiera de estos medios.</p>

    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>

    <ul v-else class="lista-contacto">
      <li v-for="c in contactos" :key="c.id_contacto || c.valor" class="card lista-contacto__item">
        <span class="badge">{{ etiquetasTipo[c.tipo] || c.tipo }}</span>
        <strong>{{ c.valor }}</strong>
        <p v-if="c.descripcion">{{ c.descripcion }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.soporte { padding: 48px 0 64px; max-width: 760px; }
.lista-contacto { list-style: none; margin: 32px 0 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.lista-contacto__item { padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; }
</style>
