<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { listarCatalogo } from '../../api/paquetes'
import { ubicaciones } from '../../api/catalogos'
import { urlArchivo } from '../../api/http'
import Paginador from '../../components/Paginador.vue'
import AlertaError from '../../components/AlertaError.vue'

const paquetes = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const departamentos = ref([])

const filtros = reactive({
  q: '',
  id_departamento: '',
  orden: 'recientes',
  page: 1,
  limit: 12,
})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit, orden: filtros.orden }
    if (filtros.q) params.q = filtros.q
    if (filtros.id_departamento) params.id_departamento = filtros.id_departamento
    const datos = await listarCatalogo(params)
    paquetes.value = datos.items
    total.value = datos.total
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}

function buscar() {
  filtros.page = 1
  cargar()
}

onMounted(async () => {
  cargar()
  try {
    departamentos.value = await ubicaciones.departamentos()
  } catch {
    // El catálogo funciona igual sin el filtro de ubicación.
  }
})

watch(() => filtros.page, cargar)
</script>

<template>
  <section class="hero">
    <div class="container hero__inner">
      
      <h1>Descubre Bolivia con quienes la conocen.</h1>
      <p class="hero__texto">
        Reserva experiencias operadas por empresas bolivianas verificadas: caminatas, travesías
        y estadías guiadas por comunidades locales en todo el país.
      </p>
      <form class="hero__buscador" @submit.prevent="buscar">
        <input
          v-model="filtros.q"
          type="search"
          placeholder="Buscar por destino o experiencia"
          aria-label="Buscar paquetes"
        />
        <select v-model="filtros.id_departamento" aria-label="Filtrar por departamento">
          <option value="">Todo Bolivia</option>
          <option v-for="d in departamentos" :key="d.id_departamento" :value="d.id_departamento">
            {{ d.nombre }}
          </option>
        </select>
        <button type="submit" class="btn btn-primary">Buscar</button>
      </form>
    </div>
  </section>

  <section class="container">
    <div class="catalogo__barra">
      <h2>Paquetes disponibles</h2>
      <select v-model="filtros.orden" @change="buscar" aria-label="Ordenar por">
        <option value="recientes">Más recientes</option>
        <option value="precio_asc">Precio: menor a mayor</option>
        <option value="precio_desc">Precio: mayor a menor</option>
      </select>
    </div>

    <AlertaError :error="error" />
    <p v-if="cargando">Cargando paquetes…</p>

    <p v-else-if="!paquetes.length" class="vacio">
      No encontramos paquetes con estos filtros. Prueba quitando la búsqueda o el departamento.
    </p>

    <div v-else class="grilla-paquetes">
      <RouterLink
        v-for="p in paquetes"
        :key="p.id_paquete"
        :to="{ name: 'paquete-detalle', params: { id: p.id_paquete } }"
        class="tarjeta-paquete card"
      >
        <div class="tarjeta-paquete__imagen">
          <img v-if="p.imagen_portada" :src="urlArchivo(p.imagen_portada)" :alt="p.nombre" loading="lazy" />
          <div v-else class="tarjeta-paquete__sin-imagen">Sin fotografía disponible</div>
        </div>
        <div class="tarjeta-paquete__cuerpo">
          <span class="badge">{{ p.municipio_destino_nombre || p.departamento_destino_nombre }}</span>
          <h3>{{ p.nombre }}</h3>
          <p class="tarjeta-paquete__empresa">{{ p.empresa_nombre }}</p>
          <div class="tarjeta-paquete__pie">
            <span v-if="p.precio_minimo" class="tarjeta-paquete__precio">Desde Bs {{ p.precio_minimo }}</span>
            <span v-if="p.proxima_salida" class="tarjeta-paquete__fecha">{{ p.proxima_salida }}</span>
          </div>
        </div>
      </RouterLink>
    </div>

    <Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </section>
</template>

<style scoped>
.hero {
  background: #075B46;
  color: #fff;
  padding: clamp(48px, 8vw, 104px) 0 64px;
  border-bottom: 8px solid #FFB703;
}
.hero__inner { max-width: 1180px; }
.hero h1 { max-width: 16ch; font-size: clamp(2.6rem, 6vw, 5rem); letter-spacing:-.035em; text-wrap:balance; }
.hero__buscador { max-width: 850px; }
.hero__buscador .btn { background:#FFB703; color:#163D35; }
.hero__buscador .btn:hover { background:#FFCD4D; }
.hero__ruta {
  font-family: var(--font-body);
  color: #C9A24A;
  font-size: 0.95rem;
  margin: 0 0 14px;
}
.hero h1 { color: #fff; margin-bottom: 18px; }
.hero__texto { color: #E3F3EB; font-size: 1.08rem; margin-bottom: 32px; }
.hero__buscador {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  background: #FFF8EC;
  padding: 10px;
  border-radius: var(--radius-m);
}
.hero__buscador input, .hero__buscador select {
  border: none;
  border-radius: var(--radius-s);
  padding: 11px 14px;
  flex: 1;
  min-width: 160px;
}

.catalogo__barra {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 48px 0 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.catalogo__barra select { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; }

.vacio { color: var(--color-ink-soft); padding: 40px 0; }

.grilla-paquetes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
  gap: 22px;
}
.tarjeta-paquete {
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.15s ease;
}
.tarjeta-paquete:hover { box-shadow: 0 2px 4px rgba(27,42,58,0.1), 0 10px 24px rgba(27,42,58,0.12); }
.tarjeta-paquete__imagen { aspect-ratio: 4/3; background: var(--color-bg); }
.tarjeta-paquete__imagen img { width: 100%; height: 100%; object-fit: cover; display: block; }
.tarjeta-paquete__sin-imagen { width: 100%; height: 100%; background: #D9E9DC; }
.tarjeta-paquete__cuerpo { padding: 16px; display: flex; flex-direction: column; gap: 6px; }
.tarjeta-paquete__cuerpo h3 { font-size: 1.05rem; }
.tarjeta-paquete__empresa { margin: 0; color: var(--color-ink-soft); font-size: 0.9rem; }
.tarjeta-paquete__pie { display: flex; justify-content: space-between; margin-top: 8px; font-size: 0.88rem; }
.tarjeta-paquete__precio { font-weight: 700; color: var(--color-carmin-deep); }
.tarjeta-paquete__fecha { color: var(--color-ink-soft); }
.tarjeta-paquete__sin-imagen {display:grid;place-items:center;color:#365C4C;font-size:.85rem;}
.tarjeta-paquete__cuerpo {padding:20px;gap:10px;}
.tarjeta-paquete__cuerpo .badge {align-self:flex-start;background:#E2F1E8;color:#075B46;border:0;}
.tarjeta-paquete__cuerpo h3 {font-size:1.35rem;}
.tarjeta-paquete__pie {border-top:1px solid var(--color-line);padding-top:14px;flex-wrap:wrap;gap:8px;}
.tarjeta-paquete__precio {font-size:1.05rem;}
@media(max-width:600px){.hero__buscador {flex-direction:column;} .hero__buscador input,.hero__buscador select {width:100%;} }
</style>
