<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import * as reservasApi from '../../api/reservas'
import { ESTADOS_RESERVA } from '../../api/reservas'
import AvisoExito from '../../components/AvisoExito.vue'
import {CModal,CModalHeader,CModalTitle,CModalBody,CModalFooter,CButton} from '@coreui/vue'
import AlertaError from '../../components/AlertaError.vue'
import * as pagosApi from '../../api/pagos'
import {urlArchivo} from '../../api/http'
const comprobanteDevolucion=ref(null)
const confirmarAccion=ref(null)
function solicitar(titulo,descripcion,accion){confirmarAccion.value={titulo,descripcion,accion}}
async function ejecutarConfirmacion(){const c=confirmarAccion.value;confirmarAccion.value=null;if(c)await c.accion()}
function devolver(){solicitar('Registrar devolución','Confirma únicamente si ya transferiste el importe al QR del viajero.',aplicarDevolucion)}
async function aplicarDevolucion(){ocupado.value=true;try{await pagosApi.registrarReembolso({id_reserva:detalle.value.id_reserva,monto:detalle.value.monto_reembolso,comprobante:comprobanteDevolucion.value});await abrir(detalle.value.id_reserva);await cargar();mensaje.value='Devolución registrada.'}catch(e){error.value=e}finally{ocupado.value=false}}
const detalle=ref(null), pagos=ref([]), motivoPago=ref(''), ocupado=ref(false)
async function abrir(id){comprobanteDevolucion.value=null;ocupado.value=true;error.value=null;try{detalle.value=await reservasApi.obtener(id);pagos.value=await pagosApi.listarPorReserva(id)}catch(e){error.value=e}finally{ocupado.value=false}}
async function revisar(p, aprobado){if(!aprobado&&!motivoPago.value.trim()){error.value={mensaje:'Escribe el motivo del rechazo.'};return}solicitar(aprobado?'Aprobar comprobante':'Rechazar comprobante',aprobado?'Verifica que el importe ingresó a la cuenta oficial.':'El viajero deberá presentar un nuevo comprobante.',()=>aplicarRevision(p,aprobado))}
async function aplicarRevision(p,aprobado){ocupado.value=true;try{await pagosApi.verificar(p.id_pago,aprobado,motivoPago.value);motivoPago.value='';mensaje.value=aprobado?'Pago aprobado.':'Pago rechazado.';await abrir(detalle.value.id_reserva);await cargar()}catch(e){error.value=e}finally{ocupado.value=false}}
import Paginador from '../../components/Paginador.vue'

const reservas = ref([])
const total = ref(0)
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ estado: '', page: 1, limit: 15 })
const motivos = ref({})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = { page: filtros.page, limit: filtros.limit }
    if (filtros.estado) params.estado = filtros.estado
    const datos = await reservasApi.listarTodas(params)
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

function cambiarEstado(id,estado){solicitar(estado==='anulada'?'Anular reserva':'Restaurar reserva','El servidor verificará si el cambio de estado está permitido.',()=>aplicarEstado(id,estado))}
async function aplicarEstado(id, estado) {
  error.value = null
  mensaje.value = null
  try {
    await reservasApi.cambiarEstadoAdmin(id, estado, motivos.value[id])
    mensaje.value = 'Estado actualizado.'
    await cargar()
    if(detalle.value) await abrir(id)
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container admin-reservas">
    <h1>Todas las reservas</h1>

    <label>Filtrar por estado de reserva <select v-model="filtros.estado" class="admin-reservas__filtro">
      <option value="">Todos los estados</option>
      <option v-for="(v, k) in ESTADOS_RESERVA" :key="k" :value="k">{{ v.etiqueta }}</option>
    </select></label>

    <AlertaError :error="error" />
    <AvisoExito :mensaje="mensaje||''"/>
    <p v-if="cargando">Cargando…</p>

    <table v-else class="tabla">
      <thead><tr><th>N.º</th><th>Reserva</th><th>Personas</th><th>Total</th><th>Estado</th><th></th></tr></thead>
      <tbody>
        <tr v-for="(r,i) in reservas" :key="r.id_reserva">
          <td>{{(filtros.page-1)*filtros.limit+i+1}}</td><td>RES-{{String(r.id_reserva).padStart(6,'0')}}</td>
          <td>{{ r.cantidad_personas }}</td>
          <td>Bs {{ r.precio_total }}</td>
          <td><span class="badge" :class="ESTADOS_RESERVA[r.estado]?.clase">{{ ESTADOS_RESERVA[r.estado]?.etiqueta || r.estado }}</span></td>
          <td class="tabla__acciones"><button class="btn btn-primary" @click="abrir(r.id_reserva)">Ver reserva</button>
            <button v-if="r.estado==='anulada'" class="btn btn-primary" @click="cambiarEstado(r.id_reserva,'pendiente_pago')">Restaurar reserva</button><template v-if="!['cancelada', 'anulada'].includes(r.estado)">
              <label>Motivo de anulación (opcional)<input v-model="motivos[r.id_reserva]" /></label>
              <button class="btn btn-quiet" @click="cambiarEstado(r.id_reserva, 'anulada')">Anular</button>
            </template>
          </td>
        </tr>
      </tbody>
    </table>

    <CModal :visible="!!detalle" size="xl" :backdrop="'static'" @close="detalle=null"><CModalHeader><CModalTitle>Revisar reserva</CModalTitle></CModalHeader><CModalBody v-if="detalle">
      <h2>Detalle de reserva RES-{{String(detalle.id_reserva).padStart(6,'0')}}</h2>
      <p>Paquete: {{detalle.paquete?.nombre}} · Empresa: {{detalle.paquete?.empresa_nombre}}</p>
      <p>Salida: {{detalle.salida?.fecha_salida}} · Contacto: {{detalle.nombre_contacto}} · Teléfono: {{detalle.telefono_contacto || 'No indicado'}}</p>
      <p>Personas: {{detalle.cantidad_personas}} · Total: Bs {{detalle.precio_total}} · Estado: {{ESTADOS_RESERVA[detalle.estado]?.etiqueta}}</p>
      <h3>Participantes</h3><div v-for="p in detalle.participantes" :key="p.id_participante"><strong>{{p.nombres}} {{p.apellidos}}</strong><p>Documento: {{p.documento_identidad||'No indicado'}} · Teléfono: {{p.telefono||'No indicado'}} · Correo: {{p.correo||'No indicado'}}</p></div>
      <h3>Comprobantes y pagos</h3><p v-if="!pagos.length">Sin pagos registrados.</p>
      <article v-for="p in pagos" :key="p.id_pago" class="card" style="padding:16px;margin:12px 0"><p>Tipo: {{p.tipo_pago}} · Importe: Bs {{p.monto}} · Estado: {{p.estado}}</p><img v-if="p.comprobante && /\.(png|jpe?g|webp)$/i.test(p.comprobante)" :src="urlArchivo(p.comprobante)" alt="Comprobante de pago" style="max-width:320px;display:block"/><a v-if="p.comprobante" :href="urlArchivo(p.comprobante)" target="_blank" rel="noopener noreferrer">Abrir comprobante</a><template v-if="p.estado==='pendiente' && detalle.estado==='pendiente_revision'"><label>Motivo del rechazo<input v-model="motivoPago" maxlength="500"/></label><button class="btn btn-primary" :disabled="ocupado" @click="revisar(p,true)">Aprobar pago</button><button class="btn btn-ghost" :disabled="ocupado" @click="revisar(p,false)">Rechazar pago</button></template></article>
      <section v-if="detalle.estado==='cancelada' && detalle.monto_reembolso>0"><h3>Devolución de reserva</h3><p>Importe calculado: Bs {{detalle.monto_reembolso}}</p><p v-if="pagos.some(p=>p.tipo_pago==='reembolso'&&p.estado==='verificado')">Ya devuelta.</p><template v-else-if="detalle.qr_reembolso"><img :src="urlArchivo(detalle.qr_reembolso)" alt="QR bancario del viajero" style="max-width:240px"/><label>Comprobante de transferencia<input type="file" accept="image/png,image/jpeg,application/pdf" @change="comprobanteDevolucion=$event.target.files[0]"/></label><button class="btn btn-primary" :disabled="ocupado||!comprobanteDevolucion" @click="devolver">Registrar devolución</button></template><p v-else>Esperando QR del viajero.</p></section></CModalBody><CModalFooter><CButton color="primary" @click="detalle=null">Finalizar y volver a reservas</CButton></CModalFooter></CModal>
    <CModal :visible="!!confirmarAccion" @close="confirmarAccion=null"><CModalHeader><CModalTitle>{{confirmarAccion?.titulo}}</CModalTitle></CModalHeader><CModalBody>{{confirmarAccion?.descripcion}}</CModalBody><CModalFooter><CButton color="secondary" @click="confirmarAccion=null">Volver</CButton><CButton color="primary" @click="ejecutarConfirmacion">Confirmar operación</CButton></CModalFooter></CModal><Paginador :page="filtros.page" :limit="filtros.limit" :total="total" @cambiar="(p) => (filtros.page = p)" />
  </div>
</template>

<style scoped>
.admin-reservas { padding: 40px 0 64px; }
.admin-reservas__filtro { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; margin: 16px 0 20px; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.tabla__acciones { display: flex; gap: 8px; align-items: center; }
.tabla__acciones input { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 6px 8px; width: 160px; }
</style>
