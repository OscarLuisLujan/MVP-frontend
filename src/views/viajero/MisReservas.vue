<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { misReservas, ESTADOS_RESERVA } from '../../api/reservas'
import AlertaError from '../../components/AlertaError.vue'
import Paginador from '../../components/Paginador.vue'

const reservas = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const filtros = reactive({ page: 1, limit: 10 })

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const datos = await misReservas({ page: filtros.page, limit: filtros.limit })
    reservas.value = datos.items ?? datos
    total.value = datos.total ?? reservas.value.length
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)
watch(() => filtros.page, cargar)
</script>

<template>
  <div class="container mis-reservas">
    <h1>Mis reservas</h1>

    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>
    <p v-else-if="!reservas.length" class="vacio">Todavía no tienes reservas. Explora el catálogo para encontrar tu próxima experiencia.</p>

    <ul v-else class="lista-reservas">
      <li v-for="r in reservas" :key="r.id_reserva" class="card lista-reservas__item">
        <div>
          <strong>Reserva {{ r.codigo_reserva || ('#' + r.id_reserva) }}</strong>
          <p class="lista-reservas__detalle">
            {{ r.cantidad_personas }} persona(s) · Bs {{ r.precio_total }}
          </p>
        </div>
        <span class="badge" :class="ESTADOS_RESERVA[r.estado]?.clase">
          {{ ESTADOS_RESERVA[r.estado]?.etiqueta || r.estado }}
        </span>
        <RouterLink :to="{ name: 'reserva-detalle', params: { id: r.id_reserva } }" class="btn btn-ghost">
          Ver detalle
        </RouterLink>
      </li>
    </ul>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.mis-reservas { padding: 40px 0 64px; }
.vacio { color: var(--color-ink-soft); padding: 32px 0; }
.lista-reservas { list-style: none; margin: 24px 0 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.lista-reservas__item { padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.lista-reservas__detalle { margin: 2px 0 0; color: var(--color-ink-soft); font-size: 0.88rem; }
</style>
