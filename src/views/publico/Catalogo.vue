<script setup>
import { ref, reactive, onMounted, onUnmounted, watch, computed } from 'vue'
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
const aperturaEl = ref(null)
const heroVisible = ref(true)
const experienciasEl = ref(null)
const experienciasVisible = ref(false)
let observadorExperiencias = null
let observadorHero = null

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
  if (typeof IntersectionObserver !== 'undefined' && aperturaEl.value) {
    observadorHero = new IntersectionObserver(([entrada]) => { heroVisible.value = entrada.isIntersecting }, { threshold: 0.05 })
    observadorHero.observe(aperturaEl.value)
  }
  if (typeof IntersectionObserver !== 'undefined' && experienciasEl.value) {
    observadorExperiencias = new IntersectionObserver(([entrada]) => { if(entrada.isIntersecting) { experienciasVisible.value = true; observadorExperiencias?.disconnect() } }, { threshold: 0.08 })
    observadorExperiencias.observe(experienciasEl.value)
  } else experienciasVisible.value = true
  cargar()
  try {
    departamentos.value = await ubicaciones.departamentos()
  } catch {
    // El catálogo funciona igual sin el filtro de ubicación.
  }
})

onUnmounted(() => {observadorHero?.disconnect();observadorExperiencias?.disconnect()})

watch(() => filtros.page, cargar)
</script>
<template>
<div class="viajes">
<section ref="aperturaEl" class="apertura-wrap" :class="{ 'hero-activo': heroVisible }"><div class="container apertura">
  <div class="introduccion"><div class="detalle-linea" aria-hidden="true"></div><h1>Bolivia, <em>más cerca.</em></h1><p>Encuentra tu próxima aventura. Explora experiencias de operadores locales y descubre Bolivia a tu manera.</p><a href="#experiencias" class="enlace">Explorar experiencias <span aria-hidden="true">→</span></a><div class="hero-manifiesto"><span>Rutas que inspiran</span><i aria-hidden="true"></i><span>Historias que conectan</span></div></div>
  <figure class="portada" v-if="portada"><span class="portada-chip">Bolivia te espera</span><img :src="urlArchivo(portada.imagen_portada)" :alt="portada.nombre" fetchpriority="high"/><figcaption><RouterLink :to="{name:'paquete-detalle',params:{id:portada.id_paquete}}">{{portada.nombre}} <span aria-hidden="true">↗</span></RouterLink></figcaption></figure>
  <div v-else class="portada-texto"><span class="portada-sol" aria-hidden="true"></span><span class="portada-cumbre" aria-hidden="true"></span><span class="portada-texto__titulo">Cada destino cuenta una historia.</span><p>Elige un destino y encuentra experiencias disponibles.</p></div>
  <form class="busqueda" @submit.prevent="explorar"><label>¿Qué te gustaría hacer?<input v-model="filtros.q" type="search" placeholder="Destino o experiencia"/></label><label>¿A dónde quieres ir?<select v-model="filtros.id_departamento"><option value="">Toda Bolivia</option><option v-for="d in departamentos" :key="d.id_departamento" :value="d.id_departamento">{{d.nombre}}</option></select></label><button class="btn btn-primary" type="submit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg> Buscar viajes</button></form>
</div></section>
<section id="experiencias" ref="experienciasEl" class="container experiencias" :class="{ 'experiencias-visible': experienciasVisible }"><div class="linea-decorativa" aria-hidden="true"><span></span><span></span><span></span></div>
<div class="destinos" aria-label="Filtrar destinos"><button :class="{activo:!filtros.id_departamento}" @click="filtros.id_departamento='';buscar()">Todos los destinos</button><button v-for="d in departamentos" :key="d.id_departamento" :class="{activo:filtros.id_departamento===d.id_departamento}" @click="filtros.id_departamento=d.id_departamento;buscar()">{{d.nombre}}</button></div>
<div class="resultados"><div><h2>Encuentra tu próxima aventura</h2><p v-if="!cargando">{{total}} experiencias disponibles</p></div><label>Ordenar por<select v-model="filtros.orden" @change="buscar"><option value="recientes">Más recientes</option><option value="precio_asc">Menor precio</option><option value="precio_desc">Mayor precio</option></select></label></div>
<AlertaError :error="error"/>
<div v-if="cargando" class="grilla" aria-live="polite"><div v-for="i in 3" :key="i" class="esqueleto">Cargando experiencia…</div></div>
<div v-else-if="!paquetes.length" class="vacio"><h3>No encontramos experiencias</h3><p>Prueba con otro destino o elimina los filtros.</p><button class="btn btn-primary" @click="limpiar">Ver todos los viajes</button></div>
<TransitionGroup v-else name="listado" tag="div" class="grilla"><RouterLink v-for="(p,indice) in paquetes" :key="p.id_paquete" :style="{'--demora':Math.min(indice,7)*65+'ms'}" :to="{name:'paquete-detalle',params:{id:p.id_paquete}}" class="viaje"><div class="foto"><img v-if="p.imagen_portada" :src="urlArchivo(p.imagen_portada)" :alt="p.nombre" loading="lazy"/><div v-else class="sin-foto"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 18 6-6 4 4 4-5 4 5"/></svg><span>Fotografía no disponible</span></div></div><div class="ubicacion">{{p.municipio_destino_nombre||p.departamento_destino_nombre}}</div><h3>{{p.nombre}}</h3><p>{{p.empresa_nombre}}</p><div class="pie"><div><small v-if="p.precio_minimo!=null">Desde · por persona</small><strong v-if="p.precio_minimo!=null">Bs {{p.precio_minimo}}</strong><small v-else>Consultar disponibilidad</small><small v-if="p.proxima_salida">Próxima salida: {{fecha(p.proxima_salida)}}</small></div><span class="flecha" aria-hidden="true">→</span></div></RouterLink></TransitionGroup>
<Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="p=>filtros.page=p"/>
</section></div>
</template>
<style scoped>
.viajes{padding-bottom:70px}.apertura{display:grid;grid-template-columns: .9fr 1.1fr;gap:0 48px;align-items:center;padding-top:38px}.introduccion{padding:30px 0 70px}.introduccion h1{font-size:clamp(3rem,5.7vw,5.7rem);line-height:1.02;letter-spacing:-.04em;font-weight:750}.introduccion em{display:block;color:#b83b27;font-style:normal}.introduccion p{font-size:1.12rem;color:var(--color-ink-soft);max-width:36ch;margin:24px 0}.enlace{font-weight:700;text-decoration:none;display:inline-flex;gap:12px;align-items:center}.portada,.portada-texto{height:390px;margin:0;border-radius:16px;overflow:hidden;position:relative;background:#f1e4da}.portada img{width:100%;height:100%;object-fit:cover}.portada figcaption{position:absolute;bottom:18px;right:18px;left:18px;background:#fff;padding:14px 18px;border-radius:12px}.portada figcaption a{display:flex;justify-content:space-between;text-decoration:none;font-weight:700;color:#202c38}.portada-texto{display:flex;flex-direction:column;justify-content:center;padding:48px;color:#713426}.portada-texto span{font-size:2.4rem;font-weight:700;line-height:1.15}.busqueda{grid-column:1/-1;position:relative;margin:-30px 32px 0;display:grid;grid-template-columns:1fr 1fr auto;align-items:end;gap:18px;background:white;padding:20px;border-radius:16px;box-shadow:0 10px 35px #26313d18}.busqueda label,.resultados label{font-size:.82rem;font-weight:650}.busqueda input,.busqueda select{width:100%;min-height:48px}.busqueda button{min-height:48px}.experiencias{scroll-margin-top:100px}.destinos{display:flex;gap:10px;overflow:auto;padding:35px 0 20px;border-bottom:1px solid var(--color-line)}.destinos button{white-space:nowrap;background:transparent;border:1px solid var(--color-line);border-radius:30px;padding:9px 17px;color:var(--color-ink);cursor:pointer}.destinos button.activo{background:#203b50;color:white;border-color:#203b50}.resultados{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:36px 0 24px}.resultados p{margin:6px 0;color:var(--color-ink-soft)}.resultados select{display:block;padding:9px;border:1px solid var(--color-line);border-radius:8px;background:white}.grilla{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 24px}.viaje{text-decoration:none;color:var(--color-ink);min-width:0;display:flex;flex-direction:column}.foto{aspect-ratio:1.45;border-radius:14px;overflow:hidden;background:#e9eef0}.foto img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}.viaje:hover img{transform:scale(1.045)}.sin-foto{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#53636c;font-size:.8rem}.ubicacion{color:#a23827;font-size:.85rem;font-weight:700;margin:14px 0 5px}.viaje h3{font-size:1.3rem;line-height:1.25}.viaje p{color:var(--color-ink-soft);margin:6px 0 16px;font-size:.9rem}.pie{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--color-line);padding-top:12px;margin-top:auto}.pie small,.pie strong{display:block}.pie small{color:var(--color-ink-soft);font-size:.8rem}.pie strong{font-size:1.25rem}.flecha{border:1px solid var(--color-line);border-radius:50%;width:38px;height:38px;display:grid;place-items:center;font-size:1.3rem}.viaje:hover .flecha{background:#203b50;color:white}.vacio,.esqueleto{padding:36px;background:#f3f5f6;border-radius:14px}.esqueleto{min-height:240px;color:#53636c}@media(max-width:800px){.apertura{grid-template-columns:1fr;gap:18px}.introduccion{padding:10px 0}.portada,.portada-texto{height:270px}.busqueda{margin:0;grid-template-columns:1fr}.grilla{grid-template-columns:repeat(2,minmax(0,1fr))}.resultados{align-items:start;flex-direction:column}}@media(max-width:480px){.grilla{grid-template-columns:1fr}.portada-texto{padding:24px}}

/* Editorial turístico: ritmo, topografía cálida y movimiento contextual. */
.viajes{background:#fcf9f4;color:#193348;overflow:hidden;padding-bottom:84px}
.apertura-wrap{position:relative;isolation:isolate;background:linear-gradient(118deg,#edf5f6 0%,#f5f2e9 48%,#fff6e8 100%);padding:26px 0 60px;overflow:hidden}
.apertura-wrap::before{content:"";position:absolute;width:650px;height:650px;right:-270px;top:-420px;border-radius:50%;background:radial-gradient(circle,rgba(233,183,113,.32),rgba(233,183,113,0) 70%);pointer-events:none;z-index:-1}
.apertura-wrap::after{content:"";position:absolute;width:460px;height:460px;left:-260px;bottom:-300px;border-radius:50%;background:radial-gradient(circle,rgba(43,110,148,.13),transparent 70%);pointer-events:none;z-index:-1}
.apertura{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:0 62px;align-items:center;padding-top:40px;max-width:1280px}
.introduccion{padding:38px 0 80px;position:relative;z-index:1}
.detalle-linea{height:5px;width:76px;background:#d66b46;border-radius:10px;margin-bottom:32px}
.introduccion h1{font-family:"Fraunces",Georgia,serif!important;font-size:clamp(3.6rem,6.5vw,6.4rem)!important;line-height:1.01!important;letter-spacing:-.035em!important;font-weight:600!important;max-width:10ch}
.introduccion em{color:#ad422d;font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:500;white-space:normal}
.introduccion p{font-family:"DM Sans",sans-serif;font-size:clamp(1.05rem,1.45vw,1.23rem);color:#455c69;max-width:42ch;line-height:1.75;margin:30px 0 28px}
.enlace{color:#883525;font-size:.96rem;border-bottom:1.5px solid currentColor;padding-bottom:5px;transition:gap .2s ease,color .2s ease}
.enlace:hover{gap:20px;color:#61261d}
.portada,.portada-texto{height:455px;border-radius:12px 12px 70px 12px;box-shadow:0 24px 54px rgba(30,56,70,.16)}
.portada{transform:translateZ(0);isolation:isolate}
.portada::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to top,rgba(18,40,53,.38),transparent 43%);pointer-events:none}
.portada img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.16,1,.3,1)}
.portada:hover img{transform:scale(1.035)}
.portada figcaption{z-index:2;left:24px;right:24px;bottom:24px;border-radius:10px;box-shadow:0 8px 18px rgba(13,41,51,.12);font-size:.95rem}
.portada figcaption a{color:#193348}
.portada-texto{background:linear-gradient(150deg,#f2e0c9,#c6dfdf);color:#193348}
.portada-texto span{font-family:"Fraunces",Georgia,serif;font-size:clamp(2rem,4vw,3.4rem)}
.busqueda{margin:-24px 20px 0;z-index:5;gap:15px 18px;padding:22px 25px;border-radius:14px;box-shadow:0 18px 42px rgba(29,53,67,.14);border:1px solid #e6ebeb}
.busqueda label{font-size:.86rem;letter-spacing:.005em;color:#314b5c}
.busqueda input,.busqueda select{margin-top:7px;min-height:54px;border-radius:9px!important;border-color:#d5e1e3!important;background:#fdfefd!important}
.busqueda button{min-height:54px;padding-inline:25px;white-space:nowrap}
.experiencias{padding-top:38px;scroll-margin-top:108px}
.linea-decorativa{display:flex;gap:6px;justify-content:flex-end;margin-bottom:4px}
.linea-decorativa span{display:block;height:4px;width:34px;background:#d4e7ed;border-radius:5px}
.linea-decorativa span:nth-child(2){background:#e8c6a2;width:18px}
.linea-decorativa span:nth-child(3){background:#bf6450;width:10px}
.destinos{padding:12px 0 27px;border-bottom-color:#d8e3e6}
.destinos button{font-family:"DM Sans",sans-serif;font-weight:650;background:#fff;border-color:#d3dfe1;transition:background .2s,color .2s,border-color .2s;min-height:43px}
.destinos button:hover{border-color:#557b8d;background:#f2f8f9}
.destinos button.activo,.destinos button.activo:hover{background:#193348;color:white;border-color:#193348}
.resultados{margin:46px 0 27px;align-items:center}
.resultados h2{font-family:"Fraunces",Georgia,serif;font-size:clamp(2rem,3.1vw,3rem);letter-spacing:-.027em;line-height:1.12;max-width:18ch}
.resultados p{color:#526879;font-size:.95rem}
.resultados select{margin-top:5px;min-height:42px}
.grilla{column-gap:25px;row-gap:38px}
.viaje{border-radius:14px;padding:0 0 4px;transition:transform .25s cubic-bezier(.16,1,.3,1)}
.viaje:hover{transform:translateY(-4px)}
.foto{aspect-ratio:1.38;border-radius:14px;background:#e3eced}
.viaje .ubicacion{letter-spacing:.025em;font-size:.78rem;font-weight:800;text-transform:uppercase;margin-top:17px}
.viaje h3{font-size:1.33rem;font-family:"DM Sans",sans-serif;letter-spacing:-.02em;line-height:1.35;min-height:0}
.viaje p{font-size:.9rem;color:#526879;margin-bottom:18px}
.pie{padding-top:15px}
.pie strong{font-family:"DM Sans",sans-serif;font-weight:800;font-size:1.28rem;letter-spacing:-.03em}
.flecha{border-color:#cbdbdf;transition:background-color .2s,color .2s,transform .2s}
.viaje:hover .flecha{background:#193348;transform:translateX(2px)}
.esqueleto{background:linear-gradient(100deg,#e5eced,#f5f6f3,#e5eced);background-size:220% 100%;animation:carga-suave 1.7s ease-in-out infinite;color:#526879}
@keyframes carga-suave{0%,100%{background-position:100% 0}50%{background-position:0 0}}
@media(prefers-reduced-motion:no-preference){
 .introduccion h1{animation:titulo-entrada .65s cubic-bezier(.16,1,.3,1) both}
 .detalle-linea{animation:linea-entrada .75s cubic-bezier(.16,1,.3,1) both}
 .portada,.portada-texto{animation:imagen-entrada .8s cubic-bezier(.16,1,.3,1) both}
 .busqueda{animation:buscador-entrada .7s .12s cubic-bezier(.16,1,.3,1) both}
 .listado-enter-active{transition:opacity .25s ease,transform .3s cubic-bezier(.16,1,.3,1)}
 .listado-enter-from{opacity:0;transform:translateY(15px)}
 .listado-leave-active{transition:opacity .18s ease;position:absolute}
 .listado-leave-to{opacity:0}
 @keyframes titulo-entrada{from{opacity:.45;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
 @keyframes linea-entrada{from{transform:scaleX(.2);transform-origin:left;opacity:.5}to{transform:scaleX(1);opacity:1}}
 @keyframes imagen-entrada{from{opacity:.65;clip-path:inset(0 0 0 12% round 12px)}to{opacity:1;clip-path:inset(0 round 12px)}}
 @keyframes buscador-entrada{from{opacity:.75;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
}
@media(max-width:950px){.apertura{gap:0 35px}.introduccion h1{font-size:clamp(3rem,6.2vw,5rem)!important}.portada,.portada-texto{height:380px}}
@media(max-width:800px){.apertura-wrap{padding-bottom:35px}.apertura{display:grid;grid-template-columns:1fr;gap:24px;padding-top:10px}.introduccion{padding:8px 0}.introduccion h1{font-size:clamp(3rem,10vw,5rem)!important;max-width:none}.introduccion p{max-width:52ch;margin:18px 0}.detalle-linea{margin-bottom:20px}.portada,.portada-texto{height:300px;border-radius:12px 12px 48px 12px}.busqueda{margin:0;grid-template-columns:1fr 1fr;gap:12px}.busqueda button{grid-column:1/-1}.experiencias{padding-top:20px}}
@media(max-width:540px){.introduccion h1{font-size:clamp(2.8rem,13vw,4.2rem)!important}.apertura{gap:18px}.portada,.portada-texto{height:235px}.busqueda{grid-template-columns:1fr;padding:16px;margin:0}.busqueda button{grid-column:auto}.destinos{padding-top:15px}.resultados{margin:30px 0 20px}.grilla{grid-template-columns:1fr;gap:28px}.foto{aspect-ratio:1.5}.viajes{padding-bottom:50px}}
@media(prefers-reduced-motion:reduce){.portada img,.viaje,.flecha{transition:none!important;transform:none!important}.esqueleto{animation:none!important}}
</style>