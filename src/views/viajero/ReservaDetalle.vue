<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import * as reservasApi from '../../api/reservas'
import * as pagosApi from '../../api/pagos'
import { ESTADOS_RESERVA } from '../../api/reservas'
import http from '../../api/http'
import AlertaError from '../../components/AlertaError.vue'

const props = defineProps({ id: { type: [String, Number], required: true } })

const reserva = ref(null)
const participantes = ref([])
const pagos = ref([])
const ultimoRechazo = ref(null)
const cargando = ref(true)
const error = ref(null)
const accionando = ref(false)
const mensajeAccion = ref(null)

const archivo = reactive({ comprobante: null })

const porcentajeConfigurado = Number(import.meta.env.VITE_ANTICIPO_PORCENTAJE || '')
const montoAnticipo = ref('')
const anticipoEsperado = computed(() => {
  if (!reserva.value || !Number.isFinite(porcentajeConfigurado) || porcentajeConfigurado <= 0 || porcentajeConfigurado > 1) return null
  return (Number(reserva.value.precio_total) * porcentajeConfigurado).toFixed(2)
})
const montoValido = computed(()=>Number.isFinite(Number(montoAnticipo.value)) && Number(montoAnticipo.value)>0 && Number(montoAnticipo.value)<=Number(reserva.value?.precio_total))

const puedeSubirComprobante = computed(() =>
  reserva.value && ['pendiente_pago', 'rechazada'].includes(reserva.value.estado)
)
const puedeEditar = computed(() =>
  reserva.value && ['pendiente_pago', 'pendiente_revision', 'rechazada'].includes(reserva.value.estado)
)
const puedeCancelar = computed(() =>
  reserva.value && ['pendiente_pago', 'pendiente_revision', 'confirmada', 'rechazada'].includes(reserva.value.estado)
)

async function cargarTodo() {
  cargando.value = true
  error.value = null
  try {
    reserva.value = await reservasApi.obtener(props.id)
    if (!montoAnticipo.value && anticipoEsperado.value) montoAnticipo.value = anticipoEsperado.value
    try {
      participantes.value = await reservasApi.participantes.porReserva(props.id)
    } catch (e) {
      error.value = e
      participantes.value = []
    }
    try {
      pagos.value = await pagosApi.listarPorReserva(props.id)
    } catch (e) {
      error.value = e
      pagos.value = []
    }
    if (reserva.value.estado === 'rechazada') {
      try {
        ultimoRechazo.value = await pagosApi.ultimoRechazo(props.id)
      } catch {
        ultimoRechazo.value = null
      }
    }
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}

async function guardarContacto() {
  try { await reservasApi.editarContacto(props.id, { nombre_contacto: reserva.value.nombre_contacto, telefono_contacto: reserva.value.telefono_contacto || '', observaciones: reserva.value.observaciones || '' }); await cargarTodo() } catch(e) { error.value = e }
}
async function guardarParticipante(p) {
  try { await reservasApi.participantes.editar(p.id_participante, { nombres:p.nombres, apellidos:p.apellidos, documento_identidad:p.documento_identidad || '', telefono:p.telefono || '', ...(p.correo ? {correo:p.correo}: {}) }); await cargarTodo() } catch(e) { error.value = e }
}
const valoracion = reactive({calificacion:5,comentario:''})
const valoracionId = ref(null), errorValoracion = ref(null), guardandoValoracion = ref(false)
const puedeValorar = computed(()=>reserva.value?.estado==='confirmada' && reserva.value?.salida?.fecha_salida && new Date(reserva.value.salida.fecha_salida)<new Date(new Date().setHours(0,0,0,0)))
async function cargarValoracion(){try{const {data}=await http.get('/observaciones/reserva/'+props.id);valoracionId.value=data.id_observacion;Object.assign(valoracion,{calificacion:data.calificacion,comentario:data.comentario||''})}catch(e){if(e.status!==404)errorValoracion.value=e}}
async function guardarValoracion(){guardandoValoracion.value=true;errorValoracion.value=null;try{if(valoracionId.value)await http.patch('/observaciones/'+valoracionId.value,{...valoracion});else await http.post('/observaciones',{...valoracion,id_reserva:Number(props.id)});await cargarValoracion();mensajeAccion.value='Valoración guardada.'}catch(e){errorValoracion.value=e}finally{guardandoValoracion.value=false}}
onMounted(async()=>{await cargarTodo();if(puedeValorar.value)await cargarValoracion()})

function seleccionarArchivo(evento) {
  archivo.comprobante = evento.target.files[0] || null
}

async function enviarComprobante() {
  if (!archivo.comprobante || !montoValido.value) return
  accionando.value = true
  error.value = null
  mensajeAccion.value = null
  try {
    await pagosApi.registrarAnticipo({
      id_reserva: reserva.value.id_reserva,
      monto: Number(montoAnticipo.value).toFixed(2),
      comprobante: archivo.comprobante,
    })
    mensajeAccion.value = 'Comprobante enviado. Quedará en revisión administrativa.'
    archivo.comprobante = null
    await cargarTodo()
  } catch (e) {
    error.value = e
  } finally {
    accionando.value = false
  }
}

async function cancelarReserva() {
  if (!window.confirm('¿Cancelar esta reserva? Pueden aplicarse penalizaciones según las condiciones vigentes.')) return
  accionando.value = true
  error.value = null
  try {
    await reservasApi.cancelar(reserva.value.id_reserva)
    mensajeAccion.value = 'Reserva cancelada.'
    await cargarTodo()
  } catch (e) {
    error.value = e
  } finally {
    accionando.value = false
  }
}
</script>

<template>
  <div class="container reserva-detalle">
    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>

    <template v-else-if="reserva">
      <div class="reserva-detalle__cabecera">
        <div>
          <h1>Reserva {{ reserva.codigo_reserva || ('#' + reserva.id_reserva) }}</h1>
          <p class="reserva-detalle__fecha">Creada el {{ reserva.fecha_reserva }}</p>
        </div>
        <span class="badge" :class="ESTADOS_RESERVA[reserva.estado]?.clase">
          {{ ESTADOS_RESERVA[reserva.estado]?.etiqueta || reserva.estado }}
        </span>
      </div>

      <p v-if="mensajeAccion" class="alert ok">{{ mensajeAccion }}</p>

      <div class="reserva-detalle__layout">
        <div>
          <section class="card seccion">
            <h2>Resumen</h2>
            <dl class="definiciones">
              <dt>Personas</dt><dd>{{ reserva.cantidad_personas }}</dd>
              <dt>Contacto</dt><dd>{{ reserva.nombre_contacto }} · {{ reserva.telefono_contacto }}</dd>
              <dt>Precio unitario</dt><dd>Bs {{ reserva.precio_unitario }}</dd>
              <dt>Precio total</dt><dd><strong>Bs {{ reserva.precio_total }}</strong></dd>
              <dt v-if="reserva.observaciones">Observaciones</dt><dd v-if="reserva.observaciones">{{ reserva.observaciones }}</dd>
            </dl>
          </section>

          <form v-if="puedeEditar" class="card seccion" @submit.prevent="guardarContacto">
<h2>Editar contacto</h2>
<label>Nombre <input v-model="reserva.nombre_contacto" required minlength="2" maxlength="150" /></label>
<label>Teléfono <input v-model="reserva.telefono_contacto" maxlength="30" /></label>
<label>Observaciones <textarea v-model="reserva.observaciones" maxlength="1000" /></label>
<button class="btn btn-primary">Guardar contacto</button>
</form>
<section v-if="participantes.length" class="card seccion">
            <h2>Participantes</h2>
            <ul class="lista-participantes">
              <li v-for="p in participantes" :key="p.id_participante">
                {{ p.nombres }} {{ p.apellidos }}
                <span v-if="p.documento_identidad"> · {{ p.documento_identidad }}</span>
<form v-if="puedeEditar" @submit.prevent="guardarParticipante(p)">
<label>Nombres <input v-model="p.nombres" required maxlength="100" /></label>
<label>Apellidos <input v-model="p.apellidos" required maxlength="100" /></label>
<label>Documento <input v-model="p.documento_identidad" maxlength="30" /></label>
<label>Teléfono <input v-model="p.telefono" maxlength="30" /></label>
<label>Correo <input v-model="p.correo" type="email" /></label>
<button class="btn btn-ghost">Guardar participante</button>
</form>
              </li>
            </ul>
          </section>

          <section v-if="ultimoRechazo" class="card seccion alert danger" style="margin:0 0 20px;">
            <h2 style="margin-bottom:6px;">Comprobante rechazado</h2>
            <p>{{ ultimoRechazo.motivo_rechazo }}</p>
          </section>

          <section v-if="puedeSubirComprobante" class="card seccion">
            <h2>Anticipo</h2>
            <p>
              Adjunta el comprobante del anticipo. El servidor valida el importe según su configuración vigente.
            </p>
            <p v-if="anticipoEsperado">Importe orientativo según la configuración del portal: <strong>Bs {{anticipoEsperado}}</strong> ({{porcentajeConfigurado*100}} %).</p>
            <p v-else>Consulta el importe vigente con soporte antes de realizar el pago.</p>
            <div class="field"><label for="monto-anticipo">Importe del comprobante (Bs)</label><input id="monto-anticipo" v-model="montoAnticipo" type="number" min="0.01" :max="Number(reserva.precio_total)" step="0.01" required/></div>
            <input type="file" accept="image/*,application/pdf" @change="seleccionarArchivo" />
            <button
              class="btn btn-primary"
              style="margin-top:14px;"
              :disabled="!archivo.comprobante || !montoValido || accionando"
              @click="enviarComprobante"
            >
              {{ accionando ? 'Enviando…' : 'Enviar comprobante' }}
            </button>
          </section>

          <form v-if="puedeValorar" class="card seccion" @submit.prevent="guardarValoracion">
<h2>{{valoracionId?'Editar valoración':'Valora tu experiencia'}}</h2><AlertaError :error="errorValoracion"/>
<div role="group" aria-label="Calificación"><button v-for="n in 5" :key="n" type="button" :aria-label="n+' estrellas'" :aria-pressed="valoracion.calificacion===n" style="font-size:2rem;color:#C98A2E;background:none;border:0;cursor:pointer" @click="valoracion.calificacion=n">{{n<=valoracion.calificacion?'★':'☆'}}</button></div>
<label>Comentario <textarea v-model="valoracion.comentario" maxlength="2000"/></label><button class="btn btn-primary" :disabled="guardandoValoracion">Guardar valoración</button></form>
<section v-if="pagos.length" class="card seccion">
            <h2>Historial de pagos</h2>
            <ul class="lista-pagos">
              <li v-for="p in pagos" :key="p.id_pago">
                Bs {{ p.monto }} ·
                <span class="badge" :class="{ ok: p.estado === 'verificado', danger: p.estado === 'rechazado', warn: p.estado === 'pendiente' }">
                  {{ p.estado }}
                </span>
              </li>
            </ul>
          </section>
        </div>

        <aside class="card seccion acciones">
          <h2>Acciones</h2>
          <button
            v-if="puedeCancelar"
            class="btn btn-ghost"
            style="width:100%;"
            :disabled="accionando"
            @click="cancelarReserva"
          >
            Cancelar reserva
          </button>
          <p class="acciones__nota">
            La cancelación está sujeta al plazo y las condiciones vigentes del servidor.
          </p>
        </aside>
      </div>
    </template>
  </div>
</template>

<style scoped>
.reserva-detalle { padding: 40px 0 64px; }
.reserva-detalle__cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
.reserva-detalle__fecha { color: var(--color-ink-soft); margin: 4px 0 0; }
.reserva-detalle__layout { display: grid; grid-template-columns: 1fr 260px; gap: 28px; align-items: start; }
@media (max-width: 860px) { .reserva-detalle__layout { grid-template-columns: 1fr; } }
.seccion { padding: 22px; margin-bottom: 20px; }
.seccion h2 { font-size: 1.1rem; margin-bottom: 12px; }
.definiciones { display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; margin: 0; }
.definiciones dt { color: var(--color-ink-soft); font-size: 0.88rem; }
.definiciones dd { margin: 0; }
.lista-participantes, .lista-pagos { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.acciones__nota { color: var(--color-ink-soft); font-size: 0.85rem; margin-top: 12px; }
</style>
