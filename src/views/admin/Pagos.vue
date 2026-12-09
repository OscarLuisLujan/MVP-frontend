<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import {CModal,CModalHeader,CModalTitle,CModalBody,CModalFooter} from '@coreui/vue'
import * as reservasApi from '../../api/reservas'
import * as pagosApi from '../../api/pagos'
import { urlArchivo } from '../../api/http'
import AlertaError from '../../components/AlertaError.vue'
import Paginador from '../../components/Paginador.vue'

const pagos = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ estado: '', page: 1, limit: 15 })
const motivos = ref({})
const reembolso = reactive({id_reserva:'',monto:'',observaciones:'',comprobante:null})
const enviandoReembolso = ref(false)
const candidatas=ref([]), seleccion=ref(null), confirmacion=ref(false), buscando=ref(false), historial=ref([])
async function cargarCandidatas(){buscando.value=true;try{let page=1,total=0,items=[];do{const d=await reservasApi.listarTodas({estado:'cancelada',page,limit:50});const lote=d.items??d;items.push(...lote);total=d.total??items.length;page++;if(!lote.length)break}while(items.length<total);candidatas.value=items; }catch(e){error.value=e}finally{buscando.value=false}}
async function elegir(){const id=reembolso.id_reserva;seleccion.value=null;historial.value=[];reembolso.monto='';reembolso.comprobante=null;if(!reembolso.id_reserva)return;try{const [d,p]=await Promise.all([reservasApi.obtener(reembolso.id_reserva),pagosApi.listarPorReserva(reembolso.id_reserva)]);if(reembolso.id_reserva!==id)return;seleccion.value=d;historial.value=p.items??p;reembolso.monto=d.monto_reembolso}catch(e){error.value=e}}
function yaDevuelta(){return historial.value.some(p=>p.tipo_pago==='reembolso'&&p.estado==='verificado')}
function confirmar(){if(seleccion.value?.qr_reembolso&&!yaDevuelta()&&reembolso.comprobante)confirmacion.value=true}

async function registrarReembolso() {
 confirmacion.value=false
 if(!seleccion.value?.qr_reembolso||yaDevuelta()||!reembolso.comprobante)return
 enviandoReembolso.value = true
 error.value = null
 try { await pagosApi.registrarReembolso(reembolso); Object.assign(reembolso,{id_reserva:'',monto:'',observaciones:'',comprobante:null}); seleccion.value=null; filtros.estado='';filtros.page=1; await cargar();await cargarCandidatas(); mensaje.value='Reembolso registrado.' } catch(e) { error.value=e } finally { enviandoReembolso.value=false }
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
onMounted(()=>{cargar();cargarCandidatas()})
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
<form class="card" style="padding:20px;margin:16px 0" @submit.prevent="confirmar">
<h2>Registrar reembolso</h2>
<label>Selecciona al viajero y su reserva<select v-model="reembolso.id_reserva" @change="elegir" required><option value="">{{buscando?'Cargando reservas…':'Seleccionar reserva cancelada'}}</option><option v-for="r in candidatas" :key="r.id_reserva" :value="r.id_reserva">RES-{{r.id_reserva}} · {{r.viajero_nombre||r.nombre_contacto}} · {{r.paquete_nombre}}</option></select></label><section v-if="seleccion" class="card" style="padding:20px;margin:16px 0"><h3>{{seleccion.nombre_contacto}}</h3><p>{{seleccion.paquete?.nombre}} · {{seleccion.telefono_contacto}}</p><p v-if="yaDevuelta()">Esta devolución ya fue registrada.</p><a v-for="p in historial.filter(p=>p.tipo_pago==='reembolso'&&p.comprobante)" :key="p.id_pago" :href="urlArchivo(p.comprobante)" target="_blank" rel="noopener noreferrer">Ver comprobante registrado</a><template v-if="!yaDevuelta()"><img v-if="seleccion.qr_reembolso" :src="urlArchivo(seleccion.qr_reembolso)" alt="QR del viajero" style="max-width:220px"/><p v-else>Esperando QR del viajero.</p></template></section>
<label>Monto (Bs) <input v-model.number="reembolso.monto" type="number" min="0.01" step="0.01" readonly required /></label>
<label>Observaciones <textarea v-model="reembolso.observaciones" maxlength="500" /></label>
<label>Comprobante <input type="file" accept="image/*,application/pdf" @change="reembolso.comprobante=$event.target.files[0] || null" /></label>
<button class="btn btn-primary" :disabled="enviandoReembolso||!seleccion?.qr_reembolso||yaDevuelta()||!reembolso.comprobante||!(Number(reembolso.monto)>0)">Registrar reembolso</button>
</form>

    <select v-model="filtros.estado" class="admin-pagos__filtro">
      <option value="">Todos los estados</option>
      <option value="pendiente">Pendientes de revisión</option>
      <option value="verificado">Verificados</option>
      <option value="rechazado">Rechazados</option>
    </select>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>
    <div v-else-if="!pagos.length" class="vacio"><h2>No hay comprobantes con este filtro</h2><p>Prueba con otro estado o revisa los pagos recibidos más adelante.</p></div>

    <ul v-else class="lista-pagos">
      <li v-for="p in pagos" :key="p.id_pago" class="card lista-pagos__item">
        <div>
          <strong>RES-{{String(p.id_reserva).padStart(6,'0')}} · {{p.viajero_nombre}}</strong><p>{{p.paquete_nombre}} · {{p.tipo_pago==='reembolso'?'Devolución':'Anticipo'}}</p>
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

<CModal :visible="confirmacion" @close="confirmacion=false"><CModalHeader><CModalTitle>Confirmar devolución</CModalTitle></CModalHeader><CModalBody><h3>Bs {{reembolso.monto}}</h3><p>Confirma que transferiste el importe a {{seleccion?.nombre_contacto}} y adjuntaste el comprobante correcto.</p></CModalBody><CModalFooter><button class="btn btn-ghost" @click="confirmacion=false">Volver</button><button class="btn btn-primary" @click="registrarReembolso">Confirmar devolución</button></CModalFooter></CModal>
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
