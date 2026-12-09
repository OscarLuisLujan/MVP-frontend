<script setup>
import {ref,watch} from 'vue'
import {CToast,CToastHeader,CToastBody} from '@coreui/vue'
const props=defineProps({error:{type:Object,default:null}})
const visible=ref(false)
watch(()=>props.error,e=>{visible.value=!!e},{immediate:true})
</script>
<template>
  <Teleport to="body">
    <div v-if="error&&visible" style="position:fixed;top:88px;right:16px;z-index:1100;width:min(380px,calc(100vw - 32px))" role="alert">
      <CToast :visible="true" :autohide="false" color="danger" class="text-white w-100 shadow">
        <CToastHeader :close-button="false"><strong class="me-auto">No se pudo completar la operación</strong><button type="button" class="btn-close" aria-label="Cerrar aviso" @click="visible=false"/></CToastHeader>
        <CToastBody>{{error.mensaje}}<ul v-if="error.detalles?.length"><li v-for="(d,i) in error.detalles" :key="i">{{d.campo}}: {{d.mensaje}}</li></ul></CToastBody>
      </CToast>
    </div>
  </Teleport>
</template>
