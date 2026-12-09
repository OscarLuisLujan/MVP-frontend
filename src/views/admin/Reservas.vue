<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import * as reservasApi from '../../api/reservas'
import { ESTADOS_RESERVA } from '../../api/reservas'
import AlertaError from '../../components/AlertaError.vue'
import Paginador from '../../components/Paginador.vue'

const reservas = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ estado: '', page: 1, limit: 15 })
const motivos = ref({})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit }
    if (filtros.estado) params.estado = filtros.estado
    const datos = await reservasApi.listarTodas(params)
    reservas.value = datos.items ?? datos
    total.value = datos.total ?? reservas.value.length
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)
watch(() => filtros.estado, () => { filtros.page = 1; cargar() })
watch(() => filtros.page, cargar)

async function cambiarEstado(id, estado) {
  error.value = null
  mensaje.value = null
  try {
    await reservasApi.cambiarEstadoAdmin(id, estado, motivos.value[id])
    mensaje.value = 'Estado actualizado.'
    cargar()
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container admin-reservas">
    <h1>Todas las reservas</h1>

    <select v-model="filtros.estado" class="admin-reservas__filtro">
      <option value="">Todos los estados</option>
      <option v-for="(v, k) in ESTADOS_RESERVA" :key="k" :value="k">{{ v.etiqueta }}</option>
    </select>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>

    <table v-else class="tabla">
      <thead><tr><th>Código</th><th>Personas</th><th>Total</th><th>Estado</th><th></th></tr></thead>
      <tbody>
        <tr v-for="r in reservas" :key="r.id_reserva">
          <td>{{ r.codigo_reserva || ('#' + r.id_reserva) }}</td>
          <td>{{ r.cantidad_personas }}</td>
          <td>Bs {{ r.precio_total }}</td>
          <td><span class="badge" :class="ESTADOS_RESERVA[r.estado]?.clase">{{ ESTADOS_RESERVA[r.estado]?.etiqueta || r.estado }}</span></td>
          <td class="tabla__acciones">
            <template v-if="!['cancelada', 'anulada'].includes(r.estado)">
              <input v-model="motivos[r.id_reserva]" placeholder="Motivo (opcional)" />
              <button class="btn btn-quiet" @click="cambiarEstado(r.id_reserva, 'anulada')">Anular</button>
            </template>
          </td>
        </tr>
      </tbody>
    </table>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.admin-reservas { padding: 40px 0 64px; }
.admin-reservas__filtro { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; margin: 16px 0 20px; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.tabla__acciones { display: flex; gap: 8px; align-items: center; }
.tabla__acciones input { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 6px 8px; width: 160px; }
</style>
