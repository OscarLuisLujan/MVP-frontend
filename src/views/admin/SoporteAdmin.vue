<script setup>
import {ref,reactive,onMounted} from 'vue'
import http,{urlArchivo} from '../../api/http'
import {soporte} from '../../api/catalogos'
import AlertaError from '../../components/AlertaError.vue'
const items=ref([]),error=ref(null),id=ref(null),busy=ref(false)
const archivo=ref(null)
const form=reactive({tipo:'telefono',valor:'',descripcion:'',activo:true})
async function cargar(){try{const d=await soporte.listarTodos();items.value=d.items??d}catch(e){error.value=e}}
function editar(x){archivo.value=null;id.value=x.id_contacto;Object.assign(form,{tipo:x.tipo,valor:x.valor,descripcion:x.descripcion||'',activo:x.activo})}
function limpiar(){archivo.value=null;id.value=null;Object.assign(form,{tipo:'telefono',valor:'',descripcion:'',activo:true})}
async function guardar(){busy.value=true;error.value=null;try{if(archivo.value){const fd=new FormData();fd.append('imagen',archivo.value);form.valor=(await http.post('/soporte/imagen',fd)).data.valor}if(form.activo&&form.tipo==='qr_pago'&&form.valor==='pendiente')throw {mensaje:'Sube el QR bancario oficial'};const {activo,...datos}=form;if(id.value)await soporte.editar(id.value,{...datos,activo});else await soporte.crear(datos);limpiar();await cargar()}catch(e){error.value=e}finally{busy.value=false}}
onMounted(cargar)
</script>
<template><div class="container" style="padding:32px 0"><h1>Canales de soporte</h1><AlertaError :error="error"/><form class="card" style="padding:20px" @submit.prevent="guardar"><h2>{{id?'Editar contacto':'Nuevo contacto'}}</h2><label>Tipo <select v-model="form.tipo"><option v-for="t in ['telefono','correo','whatsapp','direccion','horario','redes','qr_pago','logo_portal']" :key="t">{{t}}</option></select></label><label>Valor (para QR o logo, URL de la imagen) <input v-model="form.valor" :required="!archivo" maxlength="255"/></label><div v-if="['qr_pago','logo_portal'].includes(form.tipo)"><label>Subir imagen<input type="file" accept="image/png,image/jpeg,image/webp" @change="archivo=$event.target.files[0]"/></label><img v-if="form.valor && form.valor!=='pendiente'" :src="urlArchivo(form.valor)" alt="Imagen actual" style="max-width:200px"/></div><label>Descripción <textarea v-model="form.descripcion" maxlength="500"/></label><label v-if="id"><input type="checkbox" v-model="form.activo"/> Activo</label><button class="btn btn-primary" :disabled="busy">Guardar</button><button type="button" class="btn btn-ghost" @click="limpiar">Cancelar</button></form><article v-for="x in items" :key="x.id_contacto" class="card" style="padding:16px;margin-top:12px"><strong>{{x.tipo}} · {{x.valor}}</strong><p>{{x.descripcion}} · {{x.activo?'Activo':'Inactivo'}}</p><button class="btn btn-ghost" @click="editar(x)">Editar</button></article></div></template>