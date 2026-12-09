<script setup>
import { ref, onMounted } from 'vue'
import * as paquetesApi from '../../api/paquetes'
import AlertaError from '../../components/AlertaError.vue'

const pendientes = ref([])
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const motivos = ref({})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const datos = await paquetesApi.listarPendientes({})
    pendientes.value = datos.items ?? datos
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)

async function resolver(id, aprobado) {
  error.value = null
  mensaje.value = null
  try {
    await paquetesApi.resolverAprobacion(id, aprobado, aprobado ? undefined : motivos.value[id])
    mensaje.value = aprobado ? 'Paquete aprobado.' : 'Paquete rechazado.'
    cargar()
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container admin-pendientes">
    <h1>Paquetes pendientes de aprobación</h1>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>
    <p v-else-if="!pendientes.length" class="vacio">No hay paquetes pendientes.</p>

    <ul v-else class="lista-pendientes">
      <li v-for="p in pendientes" :key="p.id_paquete" class="card lista-pendientes__item">
        <div>
          <strong>{{ p.nombre }}</strong>
          <p class="lista-pendientes__detalle">{{ p.descripcion }}</p>
        </div>
        <div class="lista-pendientes__acciones">
          <input v-model="motivos[p.id_paquete]" placeholder="Motivo de rechazo (si rechaza)" />
          <button class="btn btn-primary" @click="resolver(p.id_paquete, true)">Aprobar</button>
          <button class="btn btn-ghost" @click="resolver(p.id_paquete, false)">Rechazar</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.admin-pendientes { padding: 40px 0 64px; }
.vacio { color: var(--color-ink-soft); padding: 32px 0; }
.lista-pendientes { list-style: none; margin: 24px 0 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.lista-pendientes__item { padding: 20px; display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; align-items: flex-start; }
.lista-pendientes__detalle { color: var(--color-ink-soft); margin: 4px 0 0; max-width: 60ch; }
.lista-pendientes__acciones { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.lista-pendientes__acciones input { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; width: 220px; }
</style>
