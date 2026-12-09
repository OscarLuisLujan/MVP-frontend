<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { useRouter,useRoute } from 'vue-router'
import * as paquetesApi from '../../api/paquetes'
import { ubicaciones, actividades as actividadesApi, servicios as serviciosApi, imagenes as imagenesApi } from '../../api/catalogos'
import { urlArchivo } from '../../api/http'
import AvisoExito from '../../components/AvisoExito.vue'
import AlertaError from '../../components/AlertaError.vue'

const props = defineProps({ id: { type: [String, Number], default: null } })
const router = useRouter()
const ruta=useRoute()
const paso=ref(props.id&&ruta.query.paso==='3'?3:1)
function avanzar(e){if(e.currentTarget.reportValidity())paso.value=2}
const esEdicion = computed(() => Boolean(props.id))

const departamentos = ref([])
const municipiosDestino = ref([])
const municipiosOrigen = ref([])
const catalogoActividades = ref([])
const catalogoServicios = ref([])
const imagenesPaquete = ref([])

const form = reactive({
  id_departamento_destino: '',
  id_municipio_destino: '',
  id_departamento_origen: '',
  id_municipio_origen: '',
  direccion_origen: '',
  nombre: '',
  descripcion: '',
  duracion: '',
  actividades: [],
  servicios: [],
})

const cargando = ref(true)
const guardando = ref(false)
const error = ref(null)
const mensaje = ref(null)
const archivosNuevos = ref([])

watch(() => props.id, async () => {
  cargando.value = true
  error.value = null
  try {
  departamentos.value = await ubicaciones.departamentos()
  catalogoActividades.value = await actividadesApi.listar()
  catalogoServicios.value = await serviciosApi.listar()

  if (esEdicion.value) {
    const p = await paquetesApi.obtenerFichaPrivada(props.id)
    form.id_departamento_destino = p.id_departamento_destino
    form.id_municipio_destino = p.id_municipio_destino || ''
    form.id_departamento_origen = p.id_departamento_origen
    form.id_municipio_origen = p.id_municipio_origen || ''
    form.direccion_origen = p.direccion_origen
    await cargarOrigen(false)
    form.nombre = p.nombre
    form.descripcion = p.descripcion ?? ''
    form.duracion = p.duracion ?? ''
    form.actividades = (p.actividades || []).map((a) => ({ id_actividad: a.id_actividad, nombre: catalogoActividades.value.find(x=>x.id_actividad===a.id_actividad)?.nombre??a.nombre, descripcion: a.descripcion ?? '', orden: a.orden }))
    form.servicios = (p.servicios || []).map((s) => ({ id_servicio: s.id_servicio, nombre: catalogoServicios.value.find(x=>x.id_servicio===s.id_servicio)?.nombre??s.nombre, incluido: s.incluido, detalle: s.detalle ?? '' }))
    if (form.id_departamento_destino) await cargarMunicipios()
    imagenesPaquete.value = await imagenesApi.porPaquete(props.id)
  }
  } catch (e) { error.value = e } finally { cargando.value = false }
}, { immediate: true })

async function cargarOrigen(reset = true) {
  if (reset) form.id_municipio_origen = ''
  municipiosOrigen.value = []
  if (form.id_departamento_origen) municipiosOrigen.value = await ubicaciones.municipios(form.id_departamento_origen)
}

async function cargarMunicipios(reset = false) {
  if (reset) form.id_municipio_destino = ''
  if (!form.id_departamento_destino) { municipiosDestino.value = []; return }
  municipiosDestino.value = await ubicaciones.municipios(form.id_departamento_destino)
}

function agregarActividad() {
  form.actividades.push({ id_actividad: '', descripcion: '', orden: form.actividades.length + 1 })
}
function quitarActividad(i) { form.actividades.splice(i, 1) }

function agregarServicio() {
  form.servicios.push({ id_servicio: '', incluido: true, detalle: '' })
}
function quitarServicio(i) { form.servicios.splice(i, 1) }

async function guardar() {
  guardando.value = true
  error.value = null
  mensaje.value = null
  try {
    const normalizar = (items, key) => items.map(({ nombre, ...item }) => item[key] ? { ...item, [key]: Number(item[key]) } : { ...Object.fromEntries(Object.entries(item).filter(([k]) => k !== key)), nombre: nombre?.trim() })
    const actividades = normalizar(form.actividades, 'id_actividad')
    const servicios = normalizar(form.servicios, 'id_servicio')
    for (const [items, key] of [[actividades, 'id_actividad'], [servicios, 'id_servicio']]) {
      const claves = items.map(a => a[key] || a.nombre?.toLowerCase())
      if (items.length > 50 || claves.some(k => !k) || new Set(claves).size !== claves.length) throw new Error('Completa los elementos sin repetirlos (máximo 50).')
    }
    const payload = {
      id_departamento_destino: Number(form.id_departamento_destino),
      id_departamento_origen: Number(form.id_departamento_origen),
      id_municipio_origen: form.id_municipio_origen ? Number(form.id_municipio_origen) : null,
      direccion_origen: form.direccion_origen.trim(),
      nombre: form.nombre,
      descripcion: form.descripcion,
      duracion: form.duracion,
      actividades,
      servicios,
    }
    payload.id_municipio_destino = form.id_municipio_destino ? Number(form.id_municipio_destino) : null

    if (esEdicion.value) {
      await paquetesApi.editar(props.id, payload)
      mensaje.value = 'Paquete actualizado. Si estaba aprobado, vuelve a quedar pendiente de revisión.'
      paso.value=3
    } else {
      const creado = await paquetesApi.crear(payload)
      mensaje.value = 'Paquete creado.'
      router.replace({ name: 'empresa-paquete-editar', params: { id: creado.id_paquete },query:{paso:'3'} })
      return
    }
  } catch (e) {
    error.value = e
  } finally {
    guardando.value = false
  }
}

function seleccionarImagenes(evento) {
  archivosNuevos.value = Array.from(evento.target.files || [])
}

async function subirImagenes() {
  if (!archivosNuevos.value.length) return
  error.value = null
  try {
    await imagenesApi.subir(props.id, archivosNuevos.value, { esPortada: imagenesPaquete.value.length === 0 })
    imagenesPaquete.value = await imagenesApi.porPaquete(props.id)
    archivosNuevos.value = []
    mensaje.value = 'Fotografías guardadas correctamente.'
  } catch (e) {
    error.value = e
  }
}

async function actualizarImagen(img, datos) {
  error.value = null
  try { await imagenesApi.editar(img.id_imagen, datos); imagenesPaquete.value = await imagenesApi.porPaquete(props.id); mensaje.value='Imagen actualizada.' } catch (e) { error.value = e }
}

async function eliminarImagen(id) {
  if (!window.confirm('¿Eliminar esta imagen?')) return
  error.value = null
  try {
    await imagenesApi.eliminar(id)
    imagenesPaquete.value = imagenesPaquete.value.filter((i) => i.id_imagen !== id)
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container paquete-formulario">
    <h1>{{ esEdicion ? 'Editar paquete' : 'Crear paquete' }}</h1>

    <nav class="pasos" aria-label="Pasos del paquete"><span v-for="(t,i) in ['Información y ubicación','Actividades y servicios','Fotografías','Fechas y horarios']" :key="t" :class="{actual:paso===i+1}">{{i+1}}. {{t}}</span></nav><AlertaError :error="error" />
    <AvisoExito :mensaje="mensaje||''"/>
    <p v-if="cargando">Cargando…</p>

    <form v-else-if="paso<3" class="card formulario" @submit.prevent="paso===1?avanzar($event):guardar()"><div v-show="paso===1">
      <div class="field">
        <label for="nombre">Nombre del paquete</label>
        <input id="nombre" v-model="form.nombre" required minlength="3" maxlength="200" />
      </div>
      <div class="field">
        <label for="descripcion">Descripción</label>
        <textarea id="descripcion" v-model="form.descripcion" rows="3" maxlength="4000"></textarea>
      </div>
      <div class="field-fila">
        <div class="field">
          <label for="duracion">Duración</label>
          <input id="duracion" v-model="form.duracion" placeholder="2 días" maxlength="100" />
        </div>
        <div class="field">
          <label for="departamento">Departamento de destino</label>
          <select id="departamento" v-model="form.id_departamento_destino" required @change="cargarMunicipios(true)">
            <option value="" disabled>Selecciona…</option>
            <option v-for="d in departamentos" :key="d.id_departamento" :value="d.id_departamento">{{ d.nombre }}</option>
          </select>
        </div>
        <div class="field">
          <label for="municipio">Municipio de destino (opcional)</label>
          <select id="municipio" v-model="form.id_municipio_destino">
            <option value="">Sin especificar</option>
            <option v-for="m in municipiosDestino" :key="m.id_municipio" :value="m.id_municipio">{{ m.nombre }}</option>
          </select>
        </div>
      </div>

      <h2>Punto de partida</h2>
      <div class="field-fila">
        <div class="field"><label for="origen">Departamento de origen</label><select id="origen" v-model="form.id_departamento_origen" required @change="cargarOrigen()"><option value="">Selecciona…</option><option v-for="d in departamentos" :key="d.id_departamento" :value="d.id_departamento">{{ d.nombre }}</option></select></div>
        <div class="field"><label for="municipio-origen">Municipio de origen (opcional)</label><select id="municipio-origen" v-model="form.id_municipio_origen"><option value="">Sin especificar</option><option v-for="m in municipiosOrigen" :key="m.id_municipio" :value="m.id_municipio">{{ m.nombre }}</option></select></div>
      </div>
      <div class="field"><label for="direccion-origen">Dirección de partida</label><input id="direccion-origen" v-model="form.direccion_origen" required minlength="3" maxlength="255" /></div>
      </div><div v-show="paso===2"><h2>Actividades del viaje</h2><p>Escribe el nombre o selecciona una sugerencia existente. Los horarios se asignan después, para cada fecha de viaje.</p>
      <div v-for="(a, i) in form.actividades" :key="i" class="fila-dinamica">
        <label>Nombre de actividad<input v-model="a.nombre" :list="'actividades-'+i" @input="a.id_actividad=catalogoActividades.find(x=>x.nombre.toLowerCase()===a.nombre.trim().toLowerCase())?.id_actividad||''" required minlength="2" maxlength="150"/><datalist :id="'actividades-'+i"><option v-for="opt in catalogoActividades" :key="opt.id_actividad" :value="opt.nombre"/></datalist><small v-if="a.nombre">{{a.id_actividad?'Actividad existente seleccionada':'Se creará una nueva actividad'}}</small></label>
        <label>Descripción de actividad (opcional)<input v-model="a.descripcion" maxlength="500" placeholder="Descripción en este paquete" /></label>
        <label>Orden de actividad<input v-model.number="a.orden" type="number" min="1" max="100" style="width:80px" placeholder="Orden" /></label>
        <button type="button" class="btn btn-quiet" @click="quitarActividad(i)">Quitar</button>
      </div>
      <button type="button" class="btn btn-ghost" @click="agregarActividad">+ Añadir actividad</button>

      <h2>Servicios</h2>
      <div v-for="(s, i) in form.servicios" :key="i" class="fila-dinamica">
        <label>Nombre del servicio<input v-model="s.nombre" :list="'servicios-'+i" @input="s.id_servicio=catalogoServicios.find(x=>x.nombre.toLowerCase()===s.nombre.trim().toLowerCase())?.id_servicio||''" required minlength="2" maxlength="150"/><datalist :id="'servicios-'+i"><option v-for="opt in catalogoServicios" :key="opt.id_servicio" :value="opt.nombre"/></datalist></label>
        <label class="fila-dinamica__check">
          <input type="checkbox" v-model="s.incluido" /> Incluido
        </label>
        <label>Detalle del servicio (opcional)<input v-model="s.detalle" maxlength="500" placeholder="Detalle" /></label>
        <button type="button" class="btn btn-quiet" @click="quitarServicio(i)">Quitar</button>
      </div>
      <button type="button" class="btn btn-ghost" @click="agregarServicio">+ Añadir servicio</button>

      </div><div class="formulario__guardar"><button v-if="paso===2" type="button" class="btn btn-ghost" @click="paso=1">Anterior</button>
        <button type="submit" class="btn btn-primary" :disabled="guardando">
          {{ paso===1?'Continuar a actividades':guardando?'Guardando…':'Guardar y continuar a fotografías' }}
        </button>
        <button v-if="esEdicion" type="button" class="btn btn-ghost" :disabled="guardando" @click="router.push('/empresa/paquetes')">Salir de edición sin guardar más cambios</button>
      </div>
    </form>

    <section v-if="esEdicion && !cargando && paso===3" class="card formulario imagenes-paquete">
      <h2>Fotografías del paquete</h2><button type="button" class="btn btn-ghost" @click="paso=2">Volver a actividades</button>
      <div v-if="imagenesPaquete.length" class="imagenes-paquete__grilla">
        <div v-for="img in imagenesPaquete" :key="img.id_imagen" class="imagenes-paquete__item">
          <img :src="urlArchivo(img.ruta_imagen)" :alt="img.descripcion || ''" />
          <span v-if="img.es_portada" class="badge ok">Portada</span>
          <button v-else type="button" class="btn btn-ghost" @click="actualizarImagen(img, { es_portada: true })">Usar como portada</button>
          <label>Descripción de imagen<input v-model="img.descripcion" maxlength="255" placeholder="Descripción" aria-label="Descripción de imagen" /></label>
          <button type="button" class="btn btn-ghost" @click="actualizarImagen(img, { descripcion: img.descripcion || '' })">Guardar descripción</button>
          <button class="btn btn-quiet" @click="eliminarImagen(img.id_imagen)">Eliminar</button>
        </div>
      </div>
      <label>Seleccionar fotografías del viaje<input type="file" multiple accept="image/*" @change="seleccionarImagenes" /></label>
      <button class="btn btn-ghost" style="margin-top:10px;" :disabled="!archivosNuevos.length" @click="subirImagenes">
        Subir imágenes seleccionadas
      </button>
    <button class="btn btn-primary" :disabled="archivosNuevos.length>0" @click="router.push('/empresa/paquetes/'+props.id+'/salidas')">Finalizar imágenes y continuar a fechas y horarios</button></section>
  </div>
</template>

<style scoped>
.paquete-formulario { padding: 40px 0 64px; max-width: 760px; }
.formulario { padding: 28px; margin-bottom: 24px; }
.formulario h2 { font-size: 1.1rem; margin: 24px 0 12px; }
.field-fila { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
.fila-dinamica { display: flex; gap: 10px; margin-bottom: 10px; align-items: center; flex-wrap: wrap; }
.fila-dinamica select, .fila-dinamica input[type="text"], .fila-dinamica input:not([type]) { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; }
.fila-dinamica__check { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; }
.formulario__guardar { margin-top: 24px; }
textarea { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 10px 12px; width: 100%; resize: vertical; }
.imagenes-paquete__grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; margin-bottom: 16px; }
.imagenes-paquete__item { position: relative; display: flex; flex-direction: column; gap: 6px; }
.imagenes-paquete__item img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: var(--radius-s); }
.pasos{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:20px 0}.pasos span{padding:12px;border-bottom:3px solid var(--color-line);font-size:.85rem}.pasos .actual{border-color:var(--color-carmin);font-weight:700;color:var(--color-carmin)}
</style>
