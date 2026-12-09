<script setup>
import { CModal,CModalHeader,CModalTitle,CModalBody,CModalFooter,CButton } from '@coreui/vue'
import { ref, reactive, onMounted } from 'vue'
import http,{urlArchivo} from '../../api/http'
import {useRouter} from 'vue-router'
const router=useRouter()
import * as salidasApi from '../../api/salidas'
import { horarios } from '../../api/catalogos'
import { obtenerFichaPrivada } from '../../api/paquetes'
import AvisoExito from '../../components/AvisoExito.vue'
import AlertaError from '../../components/AlertaError.vue'

const props = defineProps({ id: { type: [String, Number], required: true } })

const salidas = ref([])
const liquidacion=ref(null), qr=ref(null), subiendoQr=ref(false), cargandoLiquidacion=ref(false)
async function abrirLiquidacion(id){cargandoLiquidacion.value=true;qr.value=null;try{const {data}=await http.get('/liquidaciones/empresa/salida/'+id);liquidacion.value=data}catch(e){error.value=e}finally{cargandoLiquidacion.value=false}}
async function guardarQr(){if(!qr.value||!liquidacion.value)return;subiendoQr.value=true;try{const id=liquidacion.value.id_salida;const fd=new FormData();fd.append('imagen',qr.value);await http.patch('/liquidaciones/empresa/salida/'+id+'/qr',fd);await abrirLiquidacion(id);mensaje.value='QR enviado a administración.'}catch(e){error.value=e}finally{subiendoQr.value=false}}
const dinero=v=>Number(v??0).toFixed(2)

const confirmacion=ref(null)
async function confirmarEstado(){const c=confirmacion.value;confirmacion.value=null;if(c)await aplicarEstado(c.id,c.estado)}
const agenda = ref([]), actividades = ref([]), salidaAgenda = ref(null), horarioId = ref(null), guardandoHorario = ref(false)
const horario = reactive({id_paquete_actividad:'',hora_inicio:'',hora_fin:'',observaciones:''})
function limpiarHorario(){horarioId.value=null;Object.assign(horario,{id_paquete_actividad:'',hora_inicio:'',hora_fin:'',observaciones:''})}
async function abrirAgenda(id){salidaAgenda.value=id;limpiarHorario();agenda.value=[];error.value=null;try{const [a,p]=await Promise.all([horarios.porSalida(id),obtenerFichaPrivada(props.id)]);if(salidaAgenda.value!==id)return;agenda.value=a.items??a;actividades.value=p.actividades??p.paquete?.actividades??[]}catch(e){error.value=e}}
function editarHorario(h){horarioId.value=h.id_horario;Object.assign(horario,{id_paquete_actividad:h.id_paquete_actividad,hora_inicio:String(h.hora_inicio).slice(0,5),hora_fin:String(h.hora_fin??'').slice(0,5),observaciones:h.observaciones??''})}
async function guardarHorario(){guardandoHorario.value=true;error.value=null;try{const datos={hora_inicio:horario.hora_inicio,hora_fin:horario.hora_fin||undefined,observaciones:horario.observaciones};if(horarioId.value)await horarios.editar(horarioId.value,datos);else await horarios.crear({...datos,id_salida:Number(salidaAgenda.value),id_paquete_actividad:Number(horario.id_paquete_actividad)});await abrirAgenda(salidaAgenda.value);mensaje.value='Itinerario actualizado.'}catch(e){error.value=e}finally{guardandoHorario.value=false}}
async function borrarHorario(h){if(!confirm('¿Eliminar horario?'))return;try{await horarios.eliminar(h.id_horario);await abrirAgenda(salidaAgenda.value)}catch(e){error.value=e}}

const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const creando = ref(false)
const editando = ref(null)
function editarSalida(s) {
  editando.value = s.id_salida
  for (const k of Object.keys(form)) form[k] = s[k] ?? ''
  for (const k of ['fecha_salida','fecha_retorno']) form[k] = String(form[k]).slice(0,10)
  for (const k of ['hora_salida','hora_retorno']) form[k] = String(form[k]).slice(0,5)
}
function limpiar() { editando.value = null; Object.assign(form, {fecha_salida:'',fecha_retorno:'',hora_salida:'',hora_retorno:'',capacidad_maxima:20,precio:''}) }

const form = reactive({
  fecha_salida: '',
  fecha_retorno: '',
  hora_salida: '',
  hora_retorno: '',
  capacidad_maxima: 20,
  precio: '',
})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const {data}=await http.get('/salidas/privadas/paquete/'+props.id);salidas.value=data.items??data
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)

async function crearSalida() {
  creando.value = true
  error.value = null
  mensaje.value = null
  try {
    const datos = {
      fecha_salida: form.fecha_salida,
      fecha_retorno: form.fecha_retorno || undefined,
      hora_salida: form.hora_salida || undefined,
      hora_retorno: form.hora_retorno || undefined,
      capacidad_maxima: Number(form.capacidad_maxima),
      precio: Number(form.precio),
    }
    if (editando.value) await salidasApi.editar(editando.value, datos)
    else {const nueva=await salidasApi.crear({ ...datos, id_paquete: Number(props.id) });if(nueva?.id_salida)await abrirAgenda(nueva.id_salida)}
    mensaje.value = editando.value ? 'Salida actualizada.' : 'Salida creada.'
    limpiar()
    await cargar()
  } catch (e) {
    error.value = e
  } finally {
    creando.value = false
  }
}

function cambiarEstado(id,estado){confirmacion.value={id,estado}}
async function aplicarEstado(id, estado) {
  error.value = null
  try {
    await salidasApi.cambiarEstado(id, estado)
    mensaje.value='Estado del viaje actualizado.'
    await cargar()
    if(estado==='finalizada')await abrirLiquidacion(id)
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container panel-salidas-empresa">
    <h1>Salidas del paquete</h1><p v-if="!cargando&&!salidas.some(s=>s.estado==='programada'&&String(s.fecha_salida).slice(0,10)>=new Date().toLocaleDateString('sv-SE'))" class="alert warn">Debes registrar al menos una salida futura para solicitar aprobación.</p><button class="btn btn-primary" @click="router.push('/empresa/paquetes')">Volver a mis paquetes</button>

    <AlertaError :error="error" />
    <AvisoExito :mensaje="mensaje||''"/>

    <form class="card formulario-salida" @submit.prevent="crearSalida">
      <h2>{{ editando ? 'Editar salida' : 'Nueva salida' }}</h2>
      <div class="formulario-salida__fila">
        <div class="field">
          <label>Fecha de salida</label>
          <input v-model="form.fecha_salida" type="date" required />
        </div>
        <div class="field">
          <label>Fecha de retorno</label>
          <input v-model="form.fecha_retorno" type="date" :min="form.fecha_salida" />
        </div>
        <div class="field">
          <label>Hora de salida</label>
          <input v-model="form.hora_salida" type="time" />
        </div>
        <div class="field">
          <label>Hora de retorno</label>
          <input v-model="form.hora_retorno" type="time" />
        </div>
      </div>
      <div class="formulario-salida__fila">
        <div class="field">
          <label>Capacidad máxima</label>
          <input v-model.number="form.capacidad_maxima" type="number" min="1" max="1000" required />
        </div>
        <div class="field">
          <label>Precio (Bs)</label>
          <input v-model.number="form.precio" type="number" min="0.01" max="1000000" step="0.01" required />
        </div>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="creando">
        {{ creando ? 'Guardando…' : editando ? 'Guardar y finalizar edición' : 'Crear salida y asignar horarios' }}
      </button>
      <button v-if="editando" type="button" class="btn btn-ghost" @click="limpiar">Cancelar edición</button>
    </form>

    <p v-if="cargando">Cargando…</p>
    <table v-else class="tabla">
      <thead>
        <tr><th>N.º</th><th>Referencia</th><th>Fecha</th><th>Precio</th><th>Cupos</th><th>Estado</th><th>Resumen financiero</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        <tr v-for="(s,i) in salidas" :key="s.id_salida">
<td>{{ i+1}}</td><td>SAL-{{String(s.id_salida).padStart(6,'0')}}</td>
          <td>{{ s.fecha_salida }} · {{ s.hora_salida }}</td>
          <td>Bs {{ s.precio }}</td>
          <td>{{ s.cupos_disponibles ?? '—' }} / {{ s.capacidad_maxima }}</td>
          <td><span class="badge">{{ s.estado }}</span></td><td><dl class="finanzas-salida"><dt>Inscritos confirmados</dt><dd>{{s.inscritos_confirmados}}</dd><dt>Anticipos verificados</dt><dd>Bs {{s.anticipo_verificado}}</dd><dt>Comisión (10% del anticipo)</dt><dd>Bs {{s.comision}}</dd><dt>Liquidación estimada</dt><dd>Bs {{s.neto_anticipo}}</dd><dt>Saldo directo por cobrar</dt><dd>Bs {{s.saldo_directo}}</dd></dl></td>
          <td>
            <button class="btn btn-ghost" @click="abrirAgenda(s.id_salida)">Horarios</button><button v-if="s.estado==='finalizada'" class="btn btn-primary" :disabled="cargandoLiquidacion" @click="abrirLiquidacion(s.id_salida)">Liquidación y pago recibido</button>
            <button v-if="s.estado === 'programada'" class="btn btn-ghost" @click="editarSalida(s)">Editar</button>
            <button v-if="s.estado === 'programada'" class="btn btn-ghost" @click="cambiarEstado(s.id_salida, 'finalizada')">Cerrar viaje realizado</button>
            <button v-if="s.estado === 'programada'" class="btn btn-quiet" @click="cambiarEstado(s.id_salida, 'cancelada')">Cancelar</button>
          </td>
        </tr>
      </tbody>
    </table>
<section v-if="salidaAgenda" class="card formulario-salida">
<h2>Itinerario de salida #{{salidaAgenda}}</h2>
<button class="btn btn-ghost" @click="salidaAgenda=null">Cerrar itinerario</button>
<form @submit.prevent="guardarHorario">
<div class="field"><label>Actividad</label><select v-model="horario.id_paquete_actividad" :disabled="!!horarioId" required><option value="" disabled>Seleccionar actividad</option><option v-for="a in actividades" :key="a.id_paquete_actividad" :value="a.id_paquete_actividad">{{a.nombre ?? a.actividad_nombre ?? a.nombre_actividad}}</option></select></div>
<div class="formulario-salida__fila"><div class="field"><label for="hora-inicio">Hora de inicio</label><input id="hora-inicio" v-model="horario.hora_inicio" type="time" required/></div><div class="field"><label for="hora-fin">Hora de finalización (opcional)</label><input id="hora-fin" v-model="horario.hora_fin" type="time"/></div></div>
<div class="field"><label>Observaciones</label><textarea v-model="horario.observaciones" maxlength="500"/></div>
<button class="btn btn-primary" :disabled="guardandoHorario || (!!horario.hora_fin && horario.hora_fin<=horario.hora_inicio)">{{horarioId?'Guardar y finalizar edición':'Agregar horario'}}</button><button type="button" class="btn btn-ghost" @click="limpiarHorario">Limpiar</button>
</form>
<p v-if="!agenda.length">Todavía no hay horarios.</p>
<article v-for="h in agenda" :key="h.id_horario" style="padding:12px 0"><strong>{{h.hora_inicio}} – {{h.hora_fin || 'Sin hora final'}} · {{h.actividad_nombre ?? h.nombre_actividad ?? h.nombre ?? h.id_paquete_actividad}}</strong><p>{{h.observaciones}}</p><button class="btn btn-ghost" @click="editarHorario(h)">Editar</button><button class="btn btn-quiet" @click="borrarHorario(h)">Eliminar</button></article>
<button class="btn btn-primary" :disabled="guardandoHorario" @click="salidaAgenda=null">Finalizar itinerario</button></section><CModal :visible="!!liquidacion" size="lg" @close="liquidacion=null"><CModalHeader><CModalTitle>Liquidación de salida</CModalTitle></CModalHeader><CModalBody v-if="liquidacion"><AlertaError :error="error"/><h2>{{liquidacion.paquete_nombre}}</h2><p>Salida {{liquidacion.fecha_salida}} · #{{liquidacion.id_salida}}</p><div class="resumen-liquidacion"><div><small>Reservas confirmadas</small><strong>{{liquidacion.reservas_confirmadas}}</strong></div><div><small>Anticipos recaudados</small><strong>Bs {{dinero(liquidacion.monto_recaudado??liquidacion.recaudado)}}</strong></div><div><small>Comisión de plataforma</small><strong>Bs {{dinero(liquidacion.monto_comision??Number(liquidacion.recaudado)*0.1)}}</strong></div><div><small>{{liquidacion.estado_liquidacion==='transferida'?'Pago recibido':'Neto por recibir'}}</small><strong>Bs {{dinero(liquidacion.monto_empresa??Number(liquidacion.recaudado)*0.9)}}</strong></div></div><section v-if="liquidacion.estado_liquidacion==='transferida'"><h2>¡Pago recibido!</h2><p>Transferencia registrada el {{liquidacion.fecha_transferencia}}</p><a v-if="liquidacion.comprobante_transferencia" :href="urlArchivo(liquidacion.comprobante_transferencia)" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Ver comprobante de transferencia</a></section><section v-else-if="Number(liquidacion.recaudado)>0"><h3>{{liquidacion.qr_liquidacion?'QR bancario registrado':'Sube tu QR para recibir el pago'}}</h3><img v-if="liquidacion.qr_liquidacion" :src="urlArchivo(liquidacion.qr_liquidacion)" alt="QR bancario de empresa" style="max-width:220px;display:block;margin:12px auto"/><p v-if="liquidacion.qr_liquidacion">Pendiente de transferencia por administración.</p><template v-if="!liquidacion.id_liquidacion"><label>Imagen QR bancario<input type="file" accept="image/png,image/jpeg,image/webp" @change="qr=$event.target.files[0]||null"/></label><button class="btn btn-primary" :disabled="!qr||subiendoQr" @click="guardarQr">Enviar QR a administración</button></template></section><p v-else>No hay anticipos verificados para liquidar.</p></CModalBody><CModalFooter><CButton color="secondary" @click="liquidacion=null">Cerrar</CButton></CModalFooter></CModal><CModal :visible="!!confirmacion" @close="confirmacion=null"><CModalHeader><CModalTitle>{{confirmacion?.estado==='finalizada'?'Cerrar viaje realizado':'Cancelar viaje'}}</CModalTitle></CModalHeader><CModalBody>Esta acción modifica el estado del viaje. No la utilices para salir del formulario.</CModalBody><CModalFooter><CButton color="secondary" @click="confirmacion=null">Volver</CButton><CButton color="danger" @click="confirmarEstado">Confirmar cambio</CButton></CModalFooter></CModal><button class="btn btn-primary" style="margin:24px 0" @click="router.push('/empresa/paquetes')">Terminar gestión y volver a mis paquetes</button>
  </div>
</template>

<style scoped>
.panel-salidas-empresa { padding: 40px 0 64px; }
.formulario-salida { padding: 24px; margin: 24px 0 32px; }
.formulario-salida h2 { font-size: 1.1rem; margin-bottom: 14px; }
.formulario-salida__fila { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.finanzas-salida {font-size:.85rem;display:grid;grid-template-columns:1fr auto;gap:5px 12px}.finanzas-salida dd{margin:0;font-weight:600}.formulario-salida__fila{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.resumen-liquidacion{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:20px 0}.resumen-liquidacion div{padding:16px;border:1px solid #9f7fb966;border-radius:14px}.resumen-liquidacion strong{display:block;font-size:1.4rem;margin-top:8px}</style>
