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
const filtros = reactive({ estado: '', page: 1, limit: 15 })

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit }
    if (filtros.estado) params.estado = filtros.estado
    const datos = await reservasApi.listarDeEmpresa(params)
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
</script>

<template>
  <div class="container reservas-empresa">
    <h1>Reservas de mi empresa</h1>

    <select v-model="filtros.estado" class="reservas-empresa__filtro">
      <option value="">Todos los estados</option>
      <option v-for="(v, k) in ESTADOS_RESERVA" :key="k" :value="k">{{ v.etiqueta }}</option>
    </select>

    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>
    <p v-else-if="!reservas.length" class="vacio">No hay reservas con este filtro.</p>

    <table v-else class="tabla">
      <thead><tr><th>N.º</th><th>Código</th><th>Personas</th><th>Total</th><th>Estado</th></tr></thead>
      <tbody>
        <tr v-for="(r,i) in reservas" :key="r.id_reserva">
<td>{{(filtros.page-1)*filtros.limit+i+1}}</td>
          <td>RES-{{String(r.id_reserva).padStart(6,'0')}}</td>
          <td>{{ r.cantidad_personas }}</td>
          <td>Bs {{ r.precio_total }}</td>
          <td><span class="badge" :class="ESTADOS_RESERVA[r.estado]?.clase">{{ ESTADOS_RESERVA[r.estado]?.etiqueta || r.estado }}</span></td>
        </tr>
      </tbody>
    </table>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.reservas-empresa { padding: 40px 0 64px; }
.reservas-empresa__filtro { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; margin: 16px 0 20px; }
.vacio { color: var(--color-ink-soft); padding: 32px 0; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
</style>
