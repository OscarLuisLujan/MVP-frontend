<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import * as paquetesApi from '../../api/paquetes'
import AlertaError from '../../components/AlertaError.vue'
import Paginador from '../../components/Paginador.vue'

const paquetes = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ estado: '', estado_aprobacion: '', page: 1, limit: 10 })

const etiquetaAprobacion = {
  pendiente: { texto: 'Pendiente de aprobación', clase: 'warn' },
  aprobado: { texto: 'Aprobado', clase: 'ok' },
  rechazado: { texto: 'Rechazado', clase: 'danger' },
}

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit }
    if (filtros.estado) params.estado = filtros.estado
    if (filtros.estado_aprobacion) params.estado_aprobacion = filtros.estado_aprobacion
    const datos = await paquetesApi.listarMios(params)
    paquetes.value = datos.items ?? datos
    total.value = datos.total ?? paquetes.value.length
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)
watch(() => [filtros.estado, filtros.estado_aprobacion], () => { filtros.page = 1; cargar() })
watch(() => filtros.page, cargar)

async function enviarAprobacion(id) {
  error.value = null
  mensaje.value = null
  try {
    await paquetesApi.enviarAprobacion(id)
    mensaje.value = 'Paquete enviado a revisión.'
    cargar()
  } catch (e) {
    error.value = e
  }
}

async function archivarPaquete(id) {
  error.value = null
  mensaje.value = null
  try {
    await paquetesApi.archivar(id)
    mensaje.value = 'Paquete archivado.'
    cargar()
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container panel-paquetes">
    <div class="panel-paquetes__cabecera">
      <h1>Mis paquetes</h1>
      <RouterLink :to="{ name: 'empresa-paquete-nuevo' }" class="btn btn-primary">Crear paquete</RouterLink>
    </div>

    <div class="panel-paquetes__filtros">
      <select v-model="filtros.estado">
        <option value="">Todos los estados</option>
        <option value="activo">Activo</option>
        <option value="archivado">Archivado</option>
      </select>
      <select v-model="filtros.estado_aprobacion">
        <option value="">Toda aprobación</option>
        <option value="pendiente">Pendiente</option>
        <option value="aprobado">Aprobado</option>
        <option value="rechazado">Rechazado</option>
      </select>
    </div>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>
    <p v-else-if="!paquetes.length" class="vacio">Todavía no creaste paquetes.</p>

    <table v-else class="tabla">
      <thead>
        <tr><th>N.º</th><th>Referencia</th><th>Nombre</th><th>Estado</th><th>Aprobación</th><th></th></tr>
      </thead>
      <tbody>
        <tr v-for="(p,i) in paquetes" :key="p.id_paquete">
<td>{{(filtros.page-1)*filtros.limit+i+1}}</td><td>PAQ-{{String(p.id_paquete).padStart(6,'0')}}</td>
          <td>{{ p.nombre }}</td>
          <td><span class="badge">{{ p.estado }}</span></td>
          <td>
            <span class="badge" :class="etiquetaAprobacion[p.estado_aprobacion]?.clase">
              {{ etiquetaAprobacion[p.estado_aprobacion]?.texto || p.estado_aprobacion }}
            </span>
          </td>
          <td class="tabla__acciones">
            <RouterLink :to="{ name: 'empresa-paquete-editar', params: { id: p.id_paquete } }" class="btn btn-ghost">Editar</RouterLink>
            <RouterLink :to="{ name: 'empresa-salidas', params: { id: p.id_paquete } }" class="btn btn-ghost">Salidas</RouterLink>
            <button
              v-if="p.estado_aprobacion !== 'aprobado' && p.estado_aprobacion !== 'pendiente'"
              class="btn btn-quiet"
              @click="enviarAprobacion(p.id_paquete)"
            >
              Enviar a revisión
            </button>
            <button v-if="p.estado === 'activo'" class="btn btn-quiet" @click="archivarPaquete(p.id_paquete)">Archivar</button>
          </td>
        </tr>
      </tbody>
    </table>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.panel-paquetes { padding: 40px 0 64px; }
.panel-paquetes__cabecera { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.panel-paquetes__filtros { display: flex; gap: 10px; margin-bottom: 20px; }
.panel-paquetes__filtros select { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; }
.vacio { color: var(--color-ink-soft); padding: 32px 0; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.tabla th { font-size: 0.82rem; color: var(--color-ink-soft); text-transform: none; }
.tabla__acciones { display: flex; gap: 8px; flex-wrap: wrap; }
</style>
