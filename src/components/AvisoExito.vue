<script setup>
import {ref,watch} from 'vue'
import {CToast,CToastHeader,CToastBody} from '@coreui/vue'
const props=defineProps({mensaje:{type:String,default:''}})
const visible=ref(false)
watch(()=>props.mensaje,v=>{visible.value=!!v},{immediate:true})
</script>
<template><Teleport to="body"><div v-if="mensaje&&visible" class="aviso-exito" role="status"><CToast :visible="true" :autohide="false" color="success" class="w-100 shadow"><CToastHeader :close-button="false"><strong class="me-auto">Operación completada</strong><button type="button" class="btn-close" aria-label="Cerrar aviso" @click="visible=false"/></CToastHeader><CToastBody class="text-white">{{mensaje}}</CToastBody></CToast></div></Teleport></template>
<style scoped>.aviso-exito{position:fixed;right:16px;bottom:24px;z-index:1100;width:min(380px,calc(100vw - 32px))}</style>
