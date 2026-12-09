<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {horarios} from '../../api/catalogos'
const itinerario=ref([]),errorItinerario=ref(null)
import * as salidasApi from '../../api/salidas'
import * as reservasApi from '../../api/reservas'
import { useAuthStore } from '../../stores/auth'
import AlertaError from '../../components/AlertaError.vue'

const props = defineProps({ idSalida: { type: [String, Number], required: true } })
const router = useRouter()
const auth = useAuthStore()

const salida = ref(null)
const cargando = ref(true)
const error = ref(null)
const enviando = ref(false)

const form = reactive({
  cantidad_personas: 1,
  nombre_contacto: auth.nombreCompleto,
  telefono_contacto: auth.usuario.telefono || '',
  observaciones: '',
  participantes: [{ nombres: '', apellidos: '', documento_identidad: '', telefono: '', correo: '' }],
})

function ajustarParticipantes() {
  const cantidad = Math.max(1, Math.min(50, Math.trunc(Number(form.cantidad_personas) || 1)))
  const actual = form.participantes.length
  if (cantidad > actual) {
    for (let i = actual; i < cantidad; i++) {
      form.participantes.push({ nombres: '', apellidos: '', documento_identidad: '', telefono: '', correo: '' })
    }
  } else if (cantidad < actual) {
    form.participantes.length = cantidad
  }
}

watch(() => form.cantidad_personas, ajustarParticipantes)

onMounted(async () => {
  try {
    salida.value = await salidasApi.obtener(props.idSalida)
    try{const h=await horarios.porSalida(props.idSalida);itinerario.value=[...(h.items??h)].sort((a,b)=>String(a.hora_inicio).localeCompare(String(b.hora_inicio)))}catch(e){errorItinerario.value=e}
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
})

function limpiarParticipante(p) {
  const copia = { nombres: p.nombres, apellidos: p.apellidos }
  if (p.documento_identidad) copia.documento_identidad = p.documento_identidad
  if (p.telefono) copia.telefono = p.telefono
  if (p.correo) copia.correo = p.correo
  return copia
}

async function enviar() {
  enviando.value = true
  error.value = null
  try {
    const payload = {
      id_salida: Number(props.idSalida),
      cantidad_personas: Number(form.cantidad_personas),
      nombre_contacto: form.nombre_contacto,
      telefono_contacto: form.telefono_contacto,
      participantes: form.participantes.map(limpiarParticipante),
    }
    if (form.observaciones) payload.observaciones = form.observaciones
    const reserva = await reservasApi.crear(payload)
    router.push({ name: 'reserva-detalle', params: { id: reserva.id_reserva } })
  } catch (e) {
    error.value = e
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="container reserva-nueva">
    <h1>Confirmar datos de la reserva</h1>

    <AlertaError :error="error" />
    <p v-if="cargando">Cargando…</p>

    <template v-else-if="salida">
      <div class="card resumen-salida">
        <p>
          Salida del <strong>{{ salida.fecha_salida }}</strong>
          · Bs {{ salida.precio }} por persona
          · {{ salida.cupos_disponibles }} cupos disponibles
        </p>
      </div>

      <section class="card resumen-salida"><h2>Itinerario de tu viaje</h2><AlertaError :error="errorItinerario"/><p v-if="!itinerario.length&&!errorItinerario">La empresa todavía no publicó horarios.</p><article v-for="h in itinerario" :key="h.id_horario" style="padding:12px;border-bottom:1px solid #ddd"><strong>{{String(h.hora_inicio).slice(0,5)}} – {{h.hora_fin?String(h.hora_fin).slice(0,5):'Por definir'}} · {{h.actividad_nombre??h.nombre_actividad??h.nombre}}</strong><p v-if="h.descripcion">{{h.descripcion}}</p><p v-if="h.observaciones">{{h.observaciones}}</p></article></section><form class="card reserva-form" @submit.prevent="enviar">
        <h2>Datos de contacto</h2>
        <div class="field-fila">
          <div class="field">
            <label for="cantidad">Cantidad de personas</label>
            <input
              id="cantidad"
              v-model.number="form.cantidad_personas"
              type="number"
              min="1"
               :max="Math.min(50, Number(salida.cupos_disponibles))"
              required
            />
          </div>
          <div class="field">
            <label for="nombre_contacto">Nombre de contacto</label>
            <input id="nombre_contacto" v-model="form.nombre_contacto" required />
          </div>
        </div>
        <div class="field">
          <label for="telefono_contacto">Teléfono de contacto</label>
          <input id="telefono_contacto" v-model="form.telefono_contacto" required />
        </div>
        <div class="field">
          <label for="observaciones">Observaciones (opcional)</label>
          <textarea id="observaciones" v-model="form.observaciones" rows="2"></textarea>
        </div>

        <h2>Participantes</h2>
        <p class="reserva-form__nota">El primer participante suele ser quien reserva; completa nombres y apellidos de cada persona.</p>

        <div v-for="(p, i) in form.participantes" :key="i" class="participante">
          <h3>Persona {{ i + 1 }}</h3>
          <div class="field-fila">
            <div class="field">
              <label :for="'nombres-' + i">Nombres</label>
              <input :id="'nombres-' + i" v-model="p.nombres" required />
            </div>
            <div class="field">
              <label :for="'apellidos-' + i">Apellidos</label>
              <input :id="'apellidos-' + i" v-model="p.apellidos" required />
            </div>
          </div>
          <div class="field-fila">
            <div class="field">
              <label :for="'documento-' + i">Documento de identidad (opcional)</label>
              <input :id="'documento-' + i" v-model="p.documento_identidad" />
            </div>
            <div class="field">
              <label :for="'telefono-p-' + i">Teléfono (opcional)</label>
              <input :id="'telefono-p-' + i" v-model="p.telefono" />
            </div>
          </div>
        </div>

        <p class="reserva-form__precio">
          Total estimado: Bs {{(Number(salida.precio)*Number(form.cantidad_personas)).toFixed(2)}}. El servidor confirma el importe al crear la reserva.
        </p>

        <button type="submit" class="btn btn-primary" :disabled="enviando">
          {{ enviando ? 'Creando reserva…' : 'Confirmar reserva y continuar al pago' }}
        </button>
      </form>
    </template>
  </div>
</template>

<style scoped>
.reserva-nueva { padding: 40px 0 64px; max-width: 640px; }
.resumen-salida { padding: 16px 20px; margin-bottom: 24px; }
.resumen-salida p { margin: 0; }
.reserva-form { padding: 28px; }
.reserva-form h2 { margin: 28px 0 6px; font-size: 1.2rem; }
.reserva-form h2:first-child { margin-top: 0; }
.reserva-form__nota { color: var(--color-ink-soft); font-size: 0.9rem; margin: 0 0 16px; }
.field-fila { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.participante { border-top: 1px solid var(--color-line); padding-top: 16px; margin-top: 16px; }
.participante h3 { font-size: 0.95rem; color: var(--color-ink-soft); margin-bottom: 10px; }
.reserva-form__precio { color: var(--color-ink-soft); font-size: 0.88rem; margin: 20px 0; }
textarea { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 10px 12px; width: 100%; resize: vertical; }
</style>
