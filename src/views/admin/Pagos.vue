<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import * as pagosApi from '../../api/pagos'
import { urlArchivo } from '../../api/http'
import AlertaError from '../../components/AlertaError.vue'
import Paginador from '../../components/Paginador.vue'

const pagos = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ estado: 'pendiente', page: 1, limit: 15 })
const motivos = ref({})
const reembolso = reactive({id_reserva:'',monto:'',observaciones:'',comprobante:null})
const enviandoReembolso = ref(false)
async function registrarReembolso() {
 if (!window.confirm('¿Registrar este reembolso?')) return
 enviandoReembolso.value = true
 error.value = null
 try { await pagosApi.registrarReembolso(reembolso); Object.assign(reembolso,{id_reserva:'',monto:'',observaciones:'',comprobante:null}); await cargar(); mensaje.value='Reembolso registrado.' } catch(e) { error.value=e } finally { enviandoReembolso.value=false }
}

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit }
    if (filtros.estado) params.estado = filtros.estado
    const datos = await pagosApi.listarTodos(params)
    pagos.value = datos.items ?? datos
    total.value = datos.total ?? pagos.value.length
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)
watch(() => filtros.estado, () => { filtros.page = 1; cargar() })
watch(() => filtros.page, cargar)

async function verificar(id, aprobado) {
  error.value = null
  mensaje.value = null
  try {
    await pagosApi.verificar(id, aprobado, aprobado ? undefined : motivos.value[id])
    mensaje.value = aprobado ? 'Pago verificado; reserva confirmada.' : 'Pago rechazado; reserva marcada como rechazada.'
    cargar()
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container admin-pagos">
    <h1>Comprobantes y reembolsos</h1>
<form class="card" style="padding:20px;margin:16px 0" @submit.prevent="registrarReembolso">
<h2>Registrar reembolso</h2>
<label>Reserva <input v-model.number="reembolso.id_reserva" type="number" min="1" required /></label>
<label>Monto (Bs) <input v-model.number="reembolso.monto" type="number" min="0.01" step="0.01" required /></label>
<label>Observaciones <textarea v-model="reembolso.observaciones" maxlength="500" /></label>
<label>Comprobante <input type="file" accept="image/*,application/pdf" @change="reembolso.comprobante=$event.target.files[0] || null" /></label>
<button class="btn btn-primary" :disabled="enviandoReembolso">Registrar reembolso</button>
</form>

    <select v-model="filtros.estado" class="admin-pagos__filtro">
      <option value="">Todos los estados</option>
      <option value="pendiente">Pendientes de revisión</option>
      <option value="verificado">Verificados</option>
      <option value="rechazado">Rechazados</option><option value="reembolsado">Reembolsados</option>
    </select>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>
    <div v-else-if="!pagos.length" class="vacio"><h2>No hay comprobantes con este filtro</h2><p>Prueba con otro estado o revisa los pagos recibidos más adelante.</p></div>

    <ul v-else class="lista-pagos">
      <li v-for="p in pagos" :key="p.id_pago" class="card lista-pagos__item">
        <div>
          <strong>Reserva #{{ p.id_reserva }}</strong>
          <p class="lista-pagos__detalle">Bs {{ p.monto }} · <span class="badge">{{ p.estado }}</span></p>
          <a v-if="p.comprobante" :href="urlArchivo(p.comprobante)" target="_blank" rel="noopener">Ver comprobante</a>
        </div>
        <div v-if="p.estado === 'pendiente'" class="lista-pagos__acciones">
          <input v-model="motivos[p.id_pago]" placeholder="Motivo de rechazo" />
          <button class="btn btn-primary" @click="verificar(p.id_pago, true)">Aprobar</button>
          <button class="btn btn-ghost" @click="verificar(p.id_pago, false)">Rechazar</button>
        </div>
      </li>
    </ul>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.admin-pagos { padding: 40px 0 64px; }
.admin-pagos__filtro { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; margin: 16px 0 20px; }
.vacio { color: var(--color-ink-soft); padding: 32px 0; }
.lista-pagos { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.lista-pagos__item { padding: 18px 20px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; align-items: center; }
.lista-pagos__detalle { margin: 4px 0; color: var(--color-ink-soft); }
.lista-pagos__acciones { display: flex; gap: 8px; align-items: center; }
.lista-pagos__acciones input { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; width: 200px; }
</style>
