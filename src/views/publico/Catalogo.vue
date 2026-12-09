<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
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

function buscar() { if(filtros.page!==1) filtros.page=1; else cargar() }
const portada=computed(()=>paquetes.value.find(p=>p.imagen_portada))
function limpiar(){filtros.q='';filtros.id_departamento='';buscar()}
function explorar(){buscar();document.getElementById('experiencias')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function fecha(v){return v?new Date(String(v).slice(0,10)+'T12:00:00').toLocaleDateString('es-BO',{day:'numeric',month:'short'}):''}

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
<div class="viajes">
<section class="container apertura">
  <div class="introduccion"><h1>Bolivia, <em>más cerca.</em></h1><p>Encuentra tu próxima aventura. Explora experiencias de operadores locales y descubre Bolivia a tu manera.</p><a href="#experiencias" class="enlace">Explorar experiencias <span aria-hidden="true">→</span></a></div>
  <figure class="portada" v-if="portada"><img :src="urlArchivo(portada.imagen_portada)" :alt="portada.nombre"/><figcaption><RouterLink :to="{name:'paquete-detalle',params:{id:portada.id_paquete}}">{{portada.nombre}} <span aria-hidden="true">↗</span></RouterLink></figcaption></figure>
  <div v-else class="portada-texto"><span>Tu próximo viaje empieza aquí.</span><p>Elige un destino y encuentra experiencias disponibles.</p></div>
  <form class="busqueda" @submit.prevent="explorar"><label>¿Qué te gustaría hacer?<input v-model="filtros.q" type="search" placeholder="Destino o experiencia"/></label><label>¿A dónde quieres ir?<select v-model="filtros.id_departamento"><option value="">Toda Bolivia</option><option v-for="d in departamentos" :key="d.id_departamento" :value="d.id_departamento">{{d.nombre}}</option></select></label><button class="btn btn-primary" type="submit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg> Buscar viajes</button></form>
</section>
<section id="experiencias" class="container experiencias">
<div class="destinos" aria-label="Filtrar destinos"><button :class="{activo:!filtros.id_departamento}" @click="filtros.id_departamento='';buscar()">Todos los destinos</button><button v-for="d in departamentos" :key="d.id_departamento" :class="{activo:filtros.id_departamento===d.id_departamento}" @click="filtros.id_departamento=d.id_departamento;buscar()">{{d.nombre}}</button></div>
<div class="resultados"><div><h2>Encuentra tu próxima aventura</h2><p v-if="!cargando">{{total}} experiencias disponibles</p></div><label>Ordenar por<select v-model="filtros.orden" @change="buscar"><option value="recientes">Más recientes</option><option value="precio_asc">Menor precio</option><option value="precio_desc">Mayor precio</option></select></label></div>
<AlertaError :error="error"/>
<div v-if="cargando" class="grilla" aria-live="polite"><div v-for="i in 3" :key="i" class="esqueleto">Cargando experiencia…</div></div>
<div v-else-if="!paquetes.length" class="vacio"><h3>No encontramos experiencias</h3><p>Prueba con otro destino o elimina los filtros.</p><button class="btn btn-primary" @click="limpiar">Ver todos los viajes</button></div>
<div v-else class="grilla"><RouterLink v-for="p in paquetes" :key="p.id_paquete" :to="{name:'paquete-detalle',params:{id:p.id_paquete}}" class="viaje"><div class="foto"><img v-if="p.imagen_portada" :src="urlArchivo(p.imagen_portada)" :alt="p.nombre" loading="lazy"/><div v-else class="sin-foto"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 18 6-6 4 4 4-5 4 5"/></svg><span>Fotografía no disponible</span></div></div><div class="ubicacion">{{p.municipio_destino_nombre||p.departamento_destino_nombre}}</div><h3>{{p.nombre}}</h3><p>{{p.empresa_nombre}}</p><div class="pie"><div><small v-if="p.precio_minimo!=null">Desde · por persona</small><strong v-if="p.precio_minimo!=null">Bs {{p.precio_minimo}}</strong><small v-else>Consultar disponibilidad</small><small v-if="p.proxima_salida">Próxima salida: {{fecha(p.proxima_salida)}}</small></div><span class="flecha" aria-hidden="true">→</span></div></RouterLink></div>
<Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="p=>filtros.page=p"/>
</section></div>
</template>
<style scoped>
.viajes{padding-bottom:70px}.apertura{display:grid;grid-template-columns: .9fr 1.1fr;gap:0 48px;align-items:center;padding-top:38px}.introduccion{padding:30px 0 70px}.introduccion h1{font-size:clamp(3rem,5.7vw,5.7rem);line-height:1.02;letter-spacing:-.04em;font-weight:750}.introduccion em{display:block;color:#b83b27;font-style:normal}.introduccion p{font-size:1.12rem;color:var(--color-ink-soft);max-width:36ch;margin:24px 0}.enlace{font-weight:700;text-decoration:none;display:inline-flex;gap:12px;align-items:center}.portada,.portada-texto{height:390px;margin:0;border-radius:16px;overflow:hidden;position:relative;background:#f1e4da}.portada img{width:100%;height:100%;object-fit:cover}.portada figcaption{position:absolute;bottom:18px;right:18px;left:18px;background:#fff;padding:14px 18px;border-radius:12px}.portada figcaption a{display:flex;justify-content:space-between;text-decoration:none;font-weight:700;color:#202c38}.portada-texto{display:flex;flex-direction:column;justify-content:center;padding:48px;color:#713426}.portada-texto span{font-size:2.4rem;font-weight:700;line-height:1.15}.busqueda{grid-column:1/-1;position:relative;margin:-30px 32px 0;display:grid;grid-template-columns:1fr 1fr auto;align-items:end;gap:18px;background:white;padding:20px;border-radius:16px;box-shadow:0 10px 35px #26313d18}.busqueda label,.resultados label{font-size:.82rem;font-weight:650}.busqueda input,.busqueda select{width:100%;min-height:48px}.busqueda button{min-height:48px}.experiencias{scroll-margin-top:100px}.destinos{display:flex;gap:10px;overflow:auto;padding:35px 0 20px;border-bottom:1px solid var(--color-line)}.destinos button{white-space:nowrap;background:transparent;border:1px solid var(--color-line);border-radius:30px;padding:9px 17px;color:var(--color-ink);cursor:pointer}.destinos button.activo{background:#203b50;color:white;border-color:#203b50}.resultados{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:36px 0 24px}.resultados p{margin:6px 0;color:var(--color-ink-soft)}.resultados select{display:block;padding:9px;border:1px solid var(--color-line);border-radius:8px;background:white}.grilla{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 24px}.viaje{text-decoration:none;color:var(--color-ink);min-width:0;display:flex;flex-direction:column}.foto{aspect-ratio:1.45;border-radius:14px;overflow:hidden;background:#e9eef0}.foto img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}.viaje:hover img{transform:scale(1.045)}.sin-foto{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#53636c;font-size:.8rem}.ubicacion{color:#a23827;font-size:.85rem;font-weight:700;margin:14px 0 5px}.viaje h3{font-size:1.3rem;line-height:1.25}.viaje p{color:var(--color-ink-soft);margin:6px 0 16px;font-size:.9rem}.pie{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--color-line);padding-top:12px;margin-top:auto}.pie small,.pie strong{display:block}.pie small{color:var(--color-ink-soft);font-size:.8rem}.pie strong{font-size:1.25rem}.flecha{border:1px solid var(--color-line);border-radius:50%;width:38px;height:38px;display:grid;place-items:center;font-size:1.3rem}.viaje:hover .flecha{background:#203b50;color:white}.vacio,.esqueleto{padding:36px;background:#f3f5f6;border-radius:14px}.esqueleto{min-height:240px;color:#53636c}@media(max-width:800px){.apertura{grid-template-columns:1fr;gap:18px}.introduccion{padding:10px 0}.portada,.portada-texto{height:270px}.busqueda{margin:0;grid-template-columns:1fr}.grilla{grid-template-columns:repeat(2,minmax(0,1fr))}.resultados{align-items:start;flex-direction:column}}@media(max-width:480px){.grilla{grid-template-columns:1fr}.portada-texto{padding:24px}}
</style>