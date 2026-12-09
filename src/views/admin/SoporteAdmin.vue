<script setup>
import {ref,reactive,onMounted} from 'vue'
import {soporte} from '../../api/catalogos'
import AlertaError from '../../components/AlertaError.vue'
const items=ref([]),error=ref(null),id=ref(null),busy=ref(false)
const form=reactive({tipo:'telefono',valor:'',descripcion:'',activo:true})
async function cargar(){try{const d=await soporte.listarTodos();items.value=d.items??d}catch(e){error.value=e}}
function editar(x){id.value=x.id_contacto;Object.assign(form,{tipo:x.tipo,valor:x.valor,descripcion:x.descripcion||'',activo:x.activo})}
function limpiar(){id.value=null;Object.assign(form,{tipo:'telefono',valor:'',descripcion:'',activo:true})}
async function guardar(){busy.value=true;error.value=null;try{const {activo,...datos}=form;if(id.value)await soporte.editar(id.value,{...datos,activo});else await soporte.crear(datos);limpiar();await cargar()}catch(e){error.value=e}finally{busy.value=false}}
onMounted(cargar)
</script>
<template><div class="container" style="padding:32px 0"><h1>Canales de soporte</h1><AlertaError :error="error"/><form class="card" style="padding:20px" @submit.prevent="guardar"><h2>{{id?'Editar contacto':'Nuevo contacto'}}</h2><label>Tipo <select v-model="form.tipo"><option v-for="t in ['telefono','correo','whatsapp','direccion','horario','redes','qr_pago','logo_portal']" :key="t">{{t}}</option></select></label><label>Valor (para QR o logo, URL de la imagen) <input v-model="form.valor" required maxlength="255"/></label><label>Descripción <textarea v-model="form.descripcion" maxlength="500"/></label><label v-if="id"><input type="checkbox" v-model="form.activo"/> Activo</label><button class="btn btn-primary" :disabled="busy">Guardar</button><button type="button" class="btn btn-ghost" @click="limpiar">Cancelar</button></form><article v-for="x in items" :key="x.id_contacto" class="card" style="padding:16px;margin-top:12px"><strong>{{x.tipo}} · {{x.valor}}</strong><p>{{x.descripcion}} · {{x.activo?'Activo':'Inactivo'}}</p><button class="btn btn-ghost" @click="editar(x)">Editar</button></article></div></template>