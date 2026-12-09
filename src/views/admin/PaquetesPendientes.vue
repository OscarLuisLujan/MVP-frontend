<script setup>
import { ref, onMounted } from 'vue'
import * as paquetesApi from '../../api/paquetes'
import AlertaError from '../../components/AlertaError.vue'

import {CModal,CModalHeader,CModalTitle,CModalBody,CModalFooter} from '@coreui/vue'
import {imagenes} from '../../api/catalogos'
import {urlArchivo} from '../../api/http'
const ficha=ref(null), fotos=ref([]), revisando=ref(false)
async function revisar(p){revisando.value=true;error.value=null;try{const [d,i]=await Promise.all([paquetesApi.obtenerFichaPrivada(p.id_paquete),imagenes.porPaquete(p.id_paquete)]);ficha.value=d;fotos.value=i.items??i}catch(e){error.value=e}finally{revisando.value=false}}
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
    ficha.value=null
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
    <div v-else-if="!pendientes.length" class="vacio vacio-aprobaciones">
      <div class="vacio-aprobaciones__icono" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></svg>
      </div>
      <h2>No hay paquetes pendientes</h2>
      <p>Todo está al día por aquí. Cuando una empresa envíe un paquete a revisión, aparecerá en esta lista.</p>
      <RouterLink to="/admin" class="btn btn-primary">Volver al resumen</RouterLink>
    </div>

    <ul v-else class="lista-pendientes">
      <li v-for="p in pendientes" :key="p.id_paquete" class="card lista-pendientes__item">
        <div>
          <strong>{{ p.nombre }}</strong>
          <p class="lista-pendientes__detalle">{{ p.descripcion }}</p>
        </div>
        <div class="lista-pendientes__acciones">
          <button class="btn btn-primary" :disabled="revisando" @click="revisar(p)">Revisar paquete</button>
        </div>
      </li>
    </ul>
<CModal :visible="!!ficha" size="xl" @close="ficha=null"><CModalHeader><CModalTitle>Revisión del paquete</CModalTitle></CModalHeader><CModalBody v-if="ficha"><h2>{{ficha.nombre}}</h2><p>{{ficha.descripcion}}</p><p><strong>Duración:</strong> {{ficha.duracion}}</p><p><strong>Origen:</strong> {{ficha.municipio_origen}} · <strong>Destino:</strong> {{ficha.municipio_destino}}</p><div class="revision-fotos"><img v-for="i in fotos" :key="i.id_imagen" :src="urlArchivo(i.ruta_imagen)" :alt="i.descripcion||ficha.nombre"/></div><h3>Actividades</h3><article v-for="a in ficha.actividades" :key="a.id_actividad" class="revision-item"><strong>{{a.nombre}}</strong><p>{{a.descripcion}}</p></article><h3>Servicios</h3><article v-for="s in ficha.servicios" :key="s.id_servicio" class="revision-item"><strong>{{s.nombre}} · {{s.incluido?'Incluido':'No incluido'}}</strong><p>{{s.detalle}}</p></article><label>Motivo de rechazo<textarea v-model="motivos[ficha.id_paquete]" placeholder="Explica el motivo si rechazas el paquete"/></label></CModalBody><CModalFooter><button class="btn btn-ghost" @click="ficha=null">Volver</button><button class="btn btn-ghost" :disabled="!motivos[ficha?.id_paquete]?.trim()" @click="resolver(ficha.id_paquete,false)">Rechazar</button><button class="btn btn-primary" @click="resolver(ficha.id_paquete,true)">Aprobar paquete</button></CModalFooter></CModal>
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
.vacio-aprobaciones{align-items:center!important;text-align:center;min-height:290px!important;margin-top:24px!important}
.vacio-aprobaciones p{max-width:48ch;margin:0}
.vacio-aprobaciones__icono{display:grid;place-items:center;width:69px;height:69px;border-radius:22px;background:var(--role-tint);color:var(--color-carmin)}
.motivo-rechazo{display:flex;flex-direction:column;gap:7px;font-size:.8rem}
.motivo-rechazo input{min-width:205px}
.revision-fotos{display:flex;gap:12px;flex-wrap:wrap;margin:20px 0}.revision-fotos img{width:180px;height:120px;object-fit:cover;border-radius:12px}.revision-item{padding:14px;border-bottom:1px solid var(--color-line)}.revision-item p{margin:6px 0}</style>
