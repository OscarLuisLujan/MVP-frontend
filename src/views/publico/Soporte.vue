<script setup>
import { ref, onMounted } from 'vue'
import { soporte } from '../../api/catalogos'
import AlertaError from '../../components/AlertaError.vue'
const contactos=ref([]),error=ref(null),cargando=ref(true)
const etiquetas={telefono:'Teléfono',correo:'Correo electrónico',whatsapp:'WhatsApp',direccion:'Dirección',horario:'Horario de atención',redes:'Redes sociales'}
function enlace(c){
  const v=String(c.valor??'').trim()
  if(c.tipo==='correo' && v.includes('@')&&!v.includes(' '))return 'mailto:'+v
  if(c.tipo==='telefono'&&v.replace(/\D/g,'').length>=5)return 'tel:'+v.replace(/[^+0-9]/g,'')
  if(c.tipo==='whatsapp'&&v.replace(/\D/g,'').length>=7)return 'https://wa.me/'+v.replace(/\D/g,'')
  if(c.tipo==='redes'&&v.startsWith('https://'))return v
  return null
}
onMounted(async()=>{
  try{
    const d=await soporte.listarActivos()
    const valores=Array.isArray(d)?d:Array.isArray(d.items)?d.items:[]
    contactos.value=valores.filter(x=>etiquetas[x.tipo]&&x.activo!==false&&x.valor&&x.valor!=='pendiente')
  }catch(e){error.value=e}finally{cargando.value=false}
})
</script>

<template>
  <div class="container soporte">
    <div class="soporte-cabecera"><h1>Estamos para ayudarte</h1><p>¿Tienes dudas sobre un destino, una reserva o un pago? Escríbenos a través de nuestros canales oficiales.</p></div>
    <AlertaError :error="error"/>
    <p v-if="cargando" class="soporte-espera">Cargando canales de atención…</p>
    <div v-else-if="!contactos.length" class="vacio"><h2>Sin canales publicados por ahora</h2><p>Puedes volver a consultar nuestros medios de contacto más adelante.</p><RouterLink to="/" class="btn btn-ghost">Volver a explorar destinos</RouterLink></div>
    <div v-else class="soporte-lista">
      <article v-for="c in contactos" :key="c.id_contacto||c.tipo" class="soporte-item">
        <div class="soporte-icono"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg></div>
        <div class="soporte-item__cuerpo"><h2>{{etiquetas[c.tipo]}}</h2><a v-if="enlace(c)" :href="enlace(c)" :target="['whatsapp','redes'].includes(c.tipo)?'_blank':undefined" :rel="['whatsapp','redes'].includes(c.tipo)?'noopener noreferrer':undefined">{{c.valor}}</a><strong v-else>{{c.valor}}</strong><p v-if="c.descripcion">{{c.descripcion}}</p></div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.soporte{padding:55px 24px 85px;max-width:970px}
.soporte-cabecera{margin-bottom:32px}.soporte-cabecera p{max-width:55ch;color:var(--color-ink-soft);margin:13px 0 0}
.soporte-lista{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.soporte-item{display:flex;gap:18px;align-items:flex-start;background:var(--color-surface);padding:24px;border:1px solid var(--color-line);border-radius:14px;min-width:0}
.soporte-icono{width:48px;height:48px;flex:none;display:grid;place-items:center;background:var(--role-tint);color:var(--color-carmin);border-radius:13px}
.soporte-item h2{font-size:1.1rem!important;margin:3px 0 8px}
.soporte-item :is(strong,a){font-size:.95rem;overflow-wrap:anywhere}
.soporte-item p{font-size:.85rem;color:var(--color-ink-soft);margin:8px 0 0}
.soporte-espera{padding:30px;background:var(--color-surface);border-radius:14px}
@media(max-width:700px){.soporte-lista{grid-template-columns:1fr}.soporte{padding-top:32px}}
</style>