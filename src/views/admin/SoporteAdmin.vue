<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import http, { urlArchivo } from '../../api/http'
import { soporte } from '../../api/catalogos'
import AlertaError from '../../components/AlertaError.vue'

const emit = defineEmits(['marca-actualizada'])
const campos = [
  {tipo:'telefono', nombre:'Teléfono de atención', grupo:'contacto', ayuda:'Número que verá el viajero.'},
  {tipo:'correo', nombre:'Correo electrónico', grupo:'contacto', ayuda:'Dirección de correo de soporte.'},
  {tipo:'whatsapp', nombre:'WhatsApp', grupo:'contacto', ayuda:'Número con código de país.'},
  {tipo:'direccion', nombre:'Dirección', grupo:'contacto', ayuda:'Dirección de atención al público.'},
  {tipo:'horario', nombre:'Horario de atención', grupo:'contacto', ayuda:'Por ejemplo, lunes a viernes de 9:00 a 17:00.'},
  {tipo:'redes', nombre:'Redes sociales', grupo:'contacto', ayuda:'Enlace público a tus redes sociales.'},
  {tipo:'logo_portal', nombre:'Logotipo del portal', grupo:'identidad', ayuda:'Identidad visual que se muestra en la navegación.'},
  {tipo:'qr_pago', nombre:'QR oficial de pago', grupo:'identidad', ayuda:'Imagen utilizada en el proceso de pago.'},
]
const items = ref([])
const cargando = ref(true)
const error = ref(null)
const mensaje = ref('')
const guardando = ref(false)
const editando = ref('')
const archivo = ref(null)
const formulario = reactive({ id:null, tipo:'', valor:'', descripcion:'', activo:true })
const grupos = [{id:'contacto',titulo:'Datos de contacto',detalle:'Se muestran automáticamente en el footer y en la página de soporte.'},{id:'identidad',titulo:'Identidad y pagos',detalle:'Administra la imagen de marca y el QR de pagos sin salir de esta pantalla.'}]
const totalConfigurados = computed(() => campos.filter(c => registro(c.tipo)?.activo).length)
function registro(tipo) { return items.value.find(x=>x.tipo===tipo&&x.activo) || items.value.find(x=>x.tipo===tipo) }
function etiqueta(tipo){return campos.find(c=>c.tipo===tipo)?.nombre || tipo}
function valorMostrar(tipo){const i=registro(tipo);return i?.valor && i.valor!=='pendiente' ? i.valor : 'Sin configurar'}
function esImagen(tipo){return ['logo_portal','qr_pago'].includes(tipo)}
function editar(tipo){
  const i=registro(tipo)
  editando.value=tipo
  archivo.value=null
  mensaje.value=''
  error.value=null
  Object.assign(formulario,{id:i?.id_contacto??null,tipo,valor:i?.valor==='pendiente'?'':i?.valor??'',descripcion:i?.descripcion??'',activo:i?.activo??true})
}
function cancelar(){editando.value='';archivo.value=null;error.value=null}
async function cargar(){
  cargando.value=true
  try {
    const d=await soporte.listarTodos()
    items.value=Array.isArray(d)?d:Array.isArray(d.items)?d.items:[]
  } catch(e){error.value=e} finally{cargando.value=false}
}
async function guardar(){
  guardando.value=true;error.value=null;mensaje.value=''
  try{
    let valor=formulario.valor.trim()
    if(archivo.value){
      const fd=new FormData()
      fd.append('imagen',archivo.value)
      const respuesta=await http.post('/soporte/imagen',fd)
      valor=respuesta.data.valor
    }
    if(!valor || valor==='pendiente') throw {mensaje:'Introduce un valor o selecciona una imagen antes de guardar.'}
    const datos={tipo:formulario.tipo,valor,descripcion:formulario.descripcion.trim()}
    if(formulario.id) await soporte.editar(formulario.id,{...datos,activo:formulario.activo})
    else await soporte.crear(datos)
    await cargar()
    cancelar()
    mensaje.value=etiqueta(datos.tipo)+' actualizado correctamente.'
    emit('marca-actualizada')
  }catch(e){error.value=e}finally{guardando.value=false}
}
onMounted(cargar)
</script>

<template>
  <div class="container configuracion">
    <header class="configuracion-cabecera">
      <div><h1>Configurar ConectaComunidad</h1><p>Tu información oficial, en un solo lugar. Selecciona «Editar» cuando necesites actualizarla.</p></div>
      <div class="configuracion-progreso">{{ totalConfigurados }} de {{ campos.length }} datos configurados</div>
    </header>
    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok" role="status">{{ mensaje }}</p>
    <p v-if="cargando" class="estado-cargando">Cargando configuración…</p>

    <section v-for="grupo in (!cargando ? grupos : [])" :key="grupo.id" class="configuracion-grupo">
      <div class="configuracion-grupo__cabecera"><h2>{{ grupo.titulo }}</h2><p>{{ grupo.detalle }}</p></div>
      <div class="configuracion-lista">
        <article v-for="campo in campos.filter(c=>c.grupo===grupo.id)" :key="campo.tipo" class="configuracion-item">
          <template v-if="editando!==campo.tipo">
            <div class="configuracion-item__info">
              <div class="configuracion-item__titular"><h3>{{campo.nombre}}</h3><span v-if="registro(campo.tipo)?.activo" class="etiqueta-estado">Activo</span><span v-else class="etiqueta-estado etiqueta-estado--falta">Sin activar</span></div>
              <p v-if="!esImagen(campo.tipo)" class="configuracion-valor">{{valorMostrar(campo.tipo)}}</p>
              <img v-else-if="registro(campo.tipo)?.valor&&registro(campo.tipo).valor!=='pendiente'" class="configuracion-miniatura" :src="urlArchivo(registro(campo.tipo).valor)" :alt="campo.nombre"/>
              <p v-else class="configuracion-valor">No se ha cargado ninguna imagen.</p>
              <p v-if="registro(campo.tipo)?.descripcion" class="configuracion-nota">{{registro(campo.tipo).descripcion}}</p>
            </div>
            <button type="button" class="btn btn-ghost configuracion-editar" @click="editar(campo.tipo)">{{registro(campo.tipo)?'Editar':'Configurar'}}</button>
          </template>
          <form v-else class="configuracion-formulario" @submit.prevent="guardar">
            <h3>Editar {{campo.nombre.toLowerCase()}}</h3>
            <p>{{campo.ayuda}}</p>
            <label :for="'config-'+campo.tipo">{{esImagen(campo.tipo)?'URL actual de la imagen':'Valor'}}</label>
            <input :id="'config-'+campo.tipo" v-model="formulario.valor" :type="campo.tipo==='correo'?'email':'text'" :required="!archivo" maxlength="255" :placeholder="esImagen(campo.tipo)?'Selecciona una imagen o introduce una URL':'Escribe el dato oficial'"/>
            <label v-if="esImagen(campo.tipo)" :for="'archivo-'+campo.tipo">Cambiar imagen</label>
            <input v-if="esImagen(campo.tipo)" :id="'archivo-'+campo.tipo" type="file" accept="image/png,image/jpeg,image/webp" @change="archivo=$event.target.files?.[0]??null"/>
            <label :for="'nota-'+campo.tipo">Nota (opcional)</label>
            <textarea :id="'nota-'+campo.tipo" v-model="formulario.descripcion" rows="2" maxlength="500" placeholder="Información complementaria"/>
            <label v-if="formulario.id" class="configuracion-check"><input v-model="formulario.activo" type="checkbox"/> Mostrar este dato públicamente</label>
            <div class="configuracion-acciones"><button class="btn btn-primary" :disabled="guardando">{{guardando?'Guardando…':'Guardar cambios'}}</button><button class="btn btn-ghost" type="button" :disabled="guardando" @click="cancelar">Cancelar</button></div>
          </form>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.configuracion{padding-block:42px 80px;max-width:1120px}
.configuracion-cabecera{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:22px;margin-bottom:35px}
.configuracion-cabecera h1{margin-bottom:10px}
.configuracion-cabecera p,.configuracion-grupo__cabecera p{max-width:57ch;color:var(--color-ink-soft);margin:0}
.configuracion-progreso{padding:10px 17px;border-radius:50px;background:var(--role-tint);font-weight:700;font-size:.84rem;color:var(--color-ink)}
.configuracion-grupo{margin:35px 0}
.configuracion-grupo__cabecera{margin-bottom:17px}.configuracion-grupo__cabecera h2{margin-bottom:6px}
.configuracion-lista{background:var(--color-surface);border:1px solid var(--color-line);border-radius:16px;overflow:hidden}
.configuracion-item{display:flex;align-items:center;justify-content:space-between;gap:30px;padding:23px 26px;border-bottom:1px solid var(--color-line)}
.configuracion-item:last-child{border-bottom:0}
.configuracion-item__info{min-width:0}
.configuracion-item__titular{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:7px}
.configuracion-item h3{font-size:1rem!important;margin:0}
.configuracion-valor{overflow-wrap:anywhere;word-break:break-word;font-size:.94rem;margin:0}
.configuracion-nota{font-size:.8rem;color:var(--color-ink-soft);margin:7px 0 0}
.etiqueta-estado{font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:20px;color:#31514e;background:#e1f4ef}
.etiqueta-estado--falta{background:var(--role-tint);color:var(--color-ink-soft)}
.configuracion-miniatura{width:min(230px,100%);max-height:90px;object-fit:contain;object-position:left center;background:#fff;border-radius:8px}
.configuracion-editar{flex-shrink:0}
.configuracion-formulario{width:100%;display:grid;gap:9px;max-width:680px}
.configuracion-formulario h3{margin-bottom:0}
.configuracion-formulario p{font-size:.88rem;color:var(--color-ink-soft);margin:0 0 7px}
.configuracion-formulario input:not([type=checkbox]),.configuracion-formulario textarea{width:100%}
.configuracion-acciones{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px}
.configuracion-check{display:flex;flex-direction:row!important;align-items:center;gap:10px;margin-top:8px;font-size:.9rem}
@media(max-width:600px){.configuracion{padding-block:25px 65px}.configuracion-item{padding:21px 18px;align-items:flex-start;gap:16px}.configuracion-editar{padding-inline:12px}}
</style>