<script setup>
import http,{urlArchivo} from '../api/http'
import {ref,reactive,watch} from 'vue'
import {empresas} from '../api/organizacion'
import AlertaError from './AlertaError.vue'
const editando=ref(true)
const props=defineProps({id:{type:[Number,String],required:true}})
const fields=[['nombre_comercial','Nombre comercial',200],['nit','NIT',30],['direccion','Dirección',255],['correo','Correo',254,'email'],['telefono','Teléfono',30],['sitio_web','Sitio web',150,'url'],['logotipo','Ruta o URL del logotipo',255]]
const logo=ref(null)
const redes=reactive({facebook:'',instagram:'',tiktok:'',youtube:''})
const form=reactive({descripcion:''}),error=ref(null),busy=ref(false),ready=ref(false),saved=ref(false)
async function cargar(){ready.value=false;error.value=null;saved.value=false;try{const d=await empresas.obtener(props.id);for(const [k] of fields)form[k]=d[k]??'';form.descripcion=d.descripcion??'';Object.assign(redes,d.redes_sociales??{});ready.value=true}catch(e){error.value=e}}
watch(()=>props.id,cargar,{immediate:true})
async function guardar(){busy.value=true;error.value=null;saved.value=false;try{if(logo.value){const fd=new FormData();fd.append('imagen',logo.value);form.logotipo=(await http.post('/empresas/imagen',fd)).data.valor}const datos={...form,redes_sociales:Object.fromEntries(Object.entries(redes).filter(([,v])=>v))};for(const k of ['correo','sitio_web'])if(!datos[k])delete datos[k];await empresas.editar(props.id,datos);saved.value=true;logo.value=null;editando.value=false}catch(e){error.value=e}finally{busy.value=false}}
</script>
<template><section class="card" style="padding:24px;margin:20px 0"><h2>Perfil comercial</h2><AlertaError :error="error"/><p v-if="saved" class="alert ok">Datos actualizados.</p><button v-if="ready&&!editando" class="btn btn-primary" @click="editando=true">Editar perfil comercial</button><form v-if="ready&&editando" @submit.prevent="guardar"><div v-for="[k,label,max,type] in fields" :key="k" class="field"><label :for="'empresa-'+k">{{label}} {{k==='nombre_comercial'?'(obligatorio)':'(opcional)'}}</label><input :id="'empresa-'+k" v-model="form[k]" :type="type||'text'" :maxlength="max" :required="k==='nombre_comercial'" :minlength="k==='nombre_comercial'?2:undefined"/></div><div class="field"><img v-if="form.logotipo" :src="urlArchivo(form.logotipo)" alt="Logotipo actual" style="max-width:160px"/><label>Subir nuevo logotipo (opcional)<input type="file" accept="image/png,image/jpeg,image/webp" @change="logo=$event.target.files[0]"/></label></div><div class="field"><label for="empresa-descripcion">Descripción</label><textarea id="empresa-descripcion" v-model="form.descripcion" maxlength="2000"/></div><div v-for="(v,k) in redes" :key="k" class="field"><label :for="k">{{k}} (opcional)</label><input :id="k" v-model="redes[k]" type="url"/></div><button class="btn btn-primary" :disabled="busy">Guardar y finalizar edición</button></form></section></template>