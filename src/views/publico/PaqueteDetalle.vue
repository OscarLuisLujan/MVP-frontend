<script setup>
import { ref, onMounted, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { obtenerPorId } from '../../api/paquetes'
import { imagenes as imagenesApi } from '../../api/catalogos'
import * as salidasApi from '../../api/salidas'
import http, { urlArchivo } from '../../api/http'
import { useAuthStore } from '../../stores/auth'
import AlertaError from '../../components/AlertaError.vue'

const props = defineProps({ id: { type: [String, Number], required: true } })
const router = useRouter()
const auth = useAuthStore()

const paquete = ref(null)
const imagenes = ref([])
const salidas = ref([])
const cargando = ref(true)
const error = ref(null)
const imagenActiva = ref(0)

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const [p, imgs, sal] = await Promise.all([
      obtenerPorId(props.id),
      imagenesApi.porPaquete(props.id),
      salidasApi.listarPorPaquete(props.id, { solo_disponibles: 'true' }),
    ])
    paquete.value = p
    imagenes.value = imgs
    salidas.value = sal
    imagenActiva.value = 0
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}

const opiniones=ref([]), errorOpiniones=ref(null), paginaOpiniones=ref(1), totalOpiniones=ref(0)
async function cargarOpiniones(){errorOpiniones.value=null;try{const {data}=await http.get('/observaciones/paquete/'+props.id,{params:{page:paginaOpiniones.value,limit:10}});opiniones.value=data.items??data;totalOpiniones.value=data.total??opiniones.value.length}catch(e){errorOpiniones.value=e}}
async function moderar(o){if(!confirm('¿Eliminar esta valoración?'))return;try{await http.delete('/observaciones/'+o.id_observacion);await cargarOpiniones()}catch(e){errorOpiniones.value=e}}
onMounted(()=>{cargar();cargarOpiniones()})
watch(() => props.id, ()=>{paginaOpiniones.value=1;cargar();cargarOpiniones()})

function irAReservar(idSalida) {
  if (!auth.autenticado) {
    router.push({ name: 'login', query: { redirect: `/reservas/nueva/${idSalida}` } })
    return
  }
  router.push({ name: 'reserva-nueva', params: { idSalida } })
}
</script>

<template>
  <div class="container paquete-detalle">
    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>

    <template v-else-if="paquete">
      <nav class="migas">
        <RouterLink to="/">Paquetes</RouterLink> / {{ paquete.nombre }}
      </nav>

      <div class="paquete-detalle__layout">
        <div>
          <div class="galeria">
            <div class="galeria__principal">
              <img
                v-if="imagenes.length"
                :src="urlArchivo(imagenes[imagenActiva].ruta_imagen)"
                :alt="imagenes[imagenActiva].descripcion || paquete.nombre"
              />
              <div v-else class="galeria__sin-imagen" aria-hidden="true"></div>
            </div>
            <div v-if="imagenes.length > 1" class="galeria__miniaturas">
              <button
                v-for="(img, i) in imagenes"
                :key="img.id_imagen"
                class="galeria__miniatura"
                :class="{ activa: i === imagenActiva }"
                @click="imagenActiva = i"
              >
                <img :src="urlArchivo(img.ruta_imagen)" :alt="''" />
              </button>
            </div>
          </div>

          <header class="viaje-intro">
            <span class="viaje-kicker">Descubre Bolivia · Experiencia turística</span>
            <h1>{{ paquete.nombre }}</h1>
          <p class="paquete-detalle__empresa">
            Operado por <strong>{{ paquete.nombre_comercial || paquete.empresa?.nombre_comercial }}</strong>
            <span class="viaje-duracion">{{ paquete.duracion }}</span>
          </p>
          <p class="viaje-descripcion">{{ paquete.descripcion }}</p>
          <div class="viaje-ruta">
            <div><span>Origen</span><strong>{{ [...new Set([paquete.departamento_origen, paquete.municipio_origen].filter(Boolean))].join(' · ') }}</strong><small>{{ paquete.direccion_origen }}</small></div>
            <div><span>Destino</span><strong>{{ [...new Set([paquete.departamento_destino, paquete.municipio_destino].filter(Boolean))].join(' · ') }}</strong></div>
          </div>
          </header>

          <section v-if="paquete.actividades?.length" class="paquete-detalle__seccion">
            <h2>Itinerario</h2>
            <ol class="lista-itinerario">
              <li v-for="a in paquete.actividades" :key="a.id_actividad"><strong>{{a.nombre}}</strong><p v-if="a.descripcion">{{a.descripcion}}</p></li>
            </ol>
          </section>

          <section class="paquete-detalle__seccion"><h2>Opiniones de viajeros</h2><AlertaError :error="errorOpiniones"/><p v-if="!opiniones.length">Aún no hay valoraciones.</p><article v-for="o in opiniones" :key="o.id_observacion" class="card" style="padding:16px;margin:10px 0"><strong style="color:#A56B00" :aria-label="o.calificacion+' de 5 estrellas'">{{'★'.repeat(Number(o.calificacion))}}{{'☆'.repeat(5-Number(o.calificacion))}}</strong><p>{{o.comentario}}</p><button v-if="auth.esSuperadmin" class="btn btn-quiet" @click="moderar(o)">Eliminar valoración</button></article><button class="btn btn-ghost" :disabled="paginaOpiniones===1" @click="paginaOpiniones--;cargarOpiniones()">Anterior</button><button class="btn btn-ghost" :disabled="paginaOpiniones*10>=totalOpiniones" @click="paginaOpiniones++;cargarOpiniones()">Siguiente</button></section>
<section v-if="paquete.servicios?.length" class="paquete-detalle__seccion servicios">
            <h2>Qué incluye</h2>
            <div class="servicios__columnas">
              <div>
                <h3>Incluido</h3>
                <ul>
                  <li v-for="s in paquete.servicios.filter((s) => s.incluido)" :key="'i' + s.id_servicio">
                    <strong>{{s.nombre}}</strong><p v-if="s.detalle">{{s.detalle}}</p>
                  </li>
                </ul>
              </div>
              <div>
                <h3>No incluido</h3>
                <ul>
                  <li v-for="s in paquete.servicios.filter((s) => !s.incluido)" :key="'n' + s.id_servicio">
                    <strong>{{s.nombre}}</strong><p v-if="s.detalle">{{s.detalle}}</p>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <aside class="panel-salidas card">
          <h2>Próximas salidas</h2>
          <p v-if="!salidas.length" class="vacio">No hay salidas programadas por el momento.</p>
          <ul v-else class="lista-salidas">
            <li v-for="s in salidas" :key="s.id_salida" class="lista-salidas__item">
              <div>
                <strong>{{ s.fecha_salida }}</strong>
                <span v-if="s.fecha_retorno"> — {{ s.fecha_retorno }}</span>
                <p class="lista-salidas__detalle">
                  {{ s.hora_salida }} · Bs {{ s.precio }} · {{ s.cupos_disponibles }} cupos disponibles
                </p>
              </div>
              <button
                class="btn btn-primary"
                :disabled="s.cupos_disponibles <= 0"
                @click="irAReservar(s.id_salida)"
              >
                {{ s.cupos_disponibles <= 0 ? 'Sin cupos' : 'Reservar' }}
              </button>
            </li>
          </ul>
        </aside>
      </div>
    </template>
  </div>
</template>

<style scoped>
.paquete-detalle { padding: 32px 0 64px; }
.migas { color: var(--color-ink-soft); font-size: 0.9rem; margin-bottom: 20px; }
.migas a { color: var(--color-ink-soft); }

.paquete-detalle__layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 48px;
  align-items: start;
}
@media (max-width: 900px) {
  .paquete-detalle__layout { grid-template-columns: 1fr; }
}

.galeria__principal { aspect-ratio: 16/9; border-radius: var(--radius-m); overflow: hidden; background: var(--color-bg); margin-bottom: 10px; }
.galeria__principal img { width: 100%; height: 100%; object-fit: cover; }
.galeria__sin-imagen { width: 100%; height: 100%; background: linear-gradient(135deg, #D9D9C7, #EEF0E6); }
.galeria__miniaturas { display: flex; gap: 8px; }
.galeria__miniatura { width: 64px; height: 48px; padding: 0; border: 2px solid transparent; border-radius: var(--radius-s); overflow: hidden; cursor: pointer; }
.galeria__miniatura.activa { border-color: var(--color-carmin); }
.galeria__miniatura img { width: 100%; height: 100%; object-fit: cover; }

.paquete-detalle__empresa { color: var(--color-ink-soft); margin: 4px 0 20px; }
.paquete-detalle__seccion { margin-top: 36px; }
.lista-itinerario { padding-left: 20px; }
.lista-itinerario li { margin-bottom: 6px; }
.servicios__columnas { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.servicios__columnas ul { padding-left: 18px; margin: 6px 0 0; }

.panel-salidas { position: sticky; top: 92px; padding: 22px; }
.lista-salidas { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.lista-salidas__item { padding-top: 14px; border-top: 1px solid var(--color-line); display: flex; flex-direction: column; gap: 10px; }
.lista-salidas__item:first-child { padding-top: 0; border-top: none; }
.lista-salidas__detalle { margin: 2px 0 0; color: var(--color-ink-soft); font-size: 0.88rem; }
.paquete-detalle__seccion{padding:28px;border:1px solid var(--color-line);border-radius:18px;background:var(--color-surface);margin:28px 0}.lista-itinerario{list-style:none;counter-reset:actividad;padding:0}.lista-itinerario li{counter-increment:actividad;position:relative;padding:18px 12px 18px 60px;border-bottom:1px solid var(--color-line)}.lista-itinerario li::before{content:counter(actividad,decimal-leading-zero);position:absolute;left:0;top:16px;background:#373768;color:white;border-radius:12px;padding:10px;font-weight:700}.lista-itinerario strong{display:block;font-size:1.12rem;color:var(--color-ink)}.lista-itinerario p,.servicios li p{margin:7px 0 0;color:var(--color-ink-soft);line-height:1.65}.galeria__principal{border-radius:22px;overflow:hidden}.panel-salidas{padding:24px}.lista-salidas__item{padding:16px 0;border-bottom:1px solid var(--color-line)}
.paquete-detalle__layout{grid-template-columns:minmax(0,1fr) minmax(280px,340px);gap:32px}
.paquete-detalle__layout>div{min-width:0}
.viaje-intro{padding:28px 0 8px}
.viaje-kicker{display:inline-block;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:.72rem;color:var(--color-ink);border-left:4px solid #E06487;padding-left:10px}
.paquete-detalle .viaje-intro h1{font-family:Outfit,sans-serif;font-size:clamp(2.25rem,4.5vw,4rem);font-weight:800;line-height:1.05;letter-spacing:-.045em;margin:14px 0 20px;color:var(--color-ink);overflow-wrap:anywhere}
.viaje-intro h1::after{content:"";display:block;width:88px;height:5px;border-radius:5px;margin-top:18px;background:linear-gradient(90deg,#9F7FB9,#E06487,#ED7B5F)}
.paquete-detalle__empresa{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:.95rem}
.viaje-duracion{display:inline-block;background:#373768;color:#fff;border-radius:30px;padding:6px 14px;font-weight:700}
.viaje-descripcion{font-size:1.15rem;line-height:1.7;margin:24px 0;color:var(--color-ink)}
.viaje-ruta{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.viaje-ruta>div{padding:20px;border:1px solid var(--color-line);border-left:4px solid #9F7FB9;border-radius:14px;background:var(--color-surface)}
.viaje-ruta>div:last-child{border-left-color:#ED7B5F}
.viaje-ruta span,.viaje-ruta small{display:block;color:var(--color-ink-soft)}
.viaje-ruta span{font-size:.75rem;text-transform:uppercase;letter-spacing:.09em;font-weight:800;margin-bottom:8px}
.viaje-ruta strong{display:block;font-size:1.2rem;color:var(--color-ink);overflow-wrap:anywhere}
.paquete-detalle__seccion h2,.panel-salidas h2{font-family:Outfit,sans-serif;font-size:1.65rem;font-weight:750;border-left:4px solid #E06487;padding-left:12px}
.lista-itinerario li{border-bottom:1px solid var(--color-line);padding-top:22px;padding-bottom:22px}
.lista-itinerario strong{font-size:1.2rem}
.galeria__miniatura{width:82px;height:58px;border-radius:10px;flex-shrink:0}
.galeria__miniaturas{overflow-x:auto;padding:4px 0}
.galeria__miniatura.activa{border-color:#E06487}
.panel-salidas{border-top:4px solid #9F7FB9;top:120px}
@media(max-width:900px){.paquete-detalle__layout{grid-template-columns:minmax(0,1fr)}.panel-salidas{position:static}}
@media(max-width:480px){.viaje-ruta,.servicios__columnas{grid-template-columns:1fr}.paquete-detalle__seccion{padding:18px}}
</style>
