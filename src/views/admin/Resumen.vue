<script setup>
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import http from '../../api/http'
import AlertaError from '../../components/AlertaError.vue'

const datos=ref(null),error=ref(null),cargando=ref(false),fecha=ref('')
const alertas=[
  ['liquidaciones','Pagos pendientes a empresas','/admin/liquidaciones'],
  ['aprobaciones','Paquetes por aprobar','/admin/paquetes-pendientes'],
  ['comprobantes','Comprobantes por revisar','/admin/reservas'],
  ['devoluciones','Devoluciones pendientes','/admin/reservas'],
  ['verificaciones','Empresas por verificar','/admin/empresas'],
]
async function cargar(){
  cargando.value=true;error.value=null
  try{const [a,b]=await Promise.all([http.get('/reportes/resumen'),http.get('/liquidaciones/pendientes')]);datos.value={...a.data,indicadores:{...a.data.indicadores,liquidaciones:b.data.total}}}
  catch(e){error.value=e}
  finally{cargando.value=false}
}
onMounted(cargar)
const indicadores=computed(()=>datos.value?.indicadores??{})
const viajes=computed(()=>datos.value?.calendario?.filter(v=>!fecha.value||String(v.fecha).slice(0,10)===fecha.value)??[])
const meses=computed(()=>{
  const d=datos.value?.meses??[]
  const mapa=new Map(d.map(x=>[x.mes,Number(x.cantidad)||0]))
  const ahora=new Date()
  return Array.from({length:12},(_,i)=>{
    const mes=new Date(ahora.getFullYear(),ahora.getMonth()-11+i,1)
    const clave=mes.getFullYear()+'-'+String(mes.getMonth()+1).padStart(2,'0')
    return {clave,etiqueta:mes.toLocaleDateString('es-BO',{month:'short'}).replace('.',''),cantidad:mapa.get(clave)||0}
  })
})
const maxMes=computed(()=>Math.max(1,...meses.value.map(x=>x.cantidad)))
const pendientes=computed(()=>alertas.map(([clave,titulo,url])=>({clave,titulo,url,cantidad:Number(indicadores.value[clave])||0})))
const maxPendientes=computed(()=>Math.max(1,...pendientes.value.map(x=>x.cantidad)))
const totalPendientes=computed(()=>pendientes.value.reduce((a,b)=>a+b.cantidad,0))
function exportar(){
  const rows=[['Fecha','Hora','Paquete','Empresa'],...viajes.value.map(v=>[v.fecha,v.hora_salida,v.paquete,v.empresa])]
  const csv=rows.map(r=>r.map(v=>{
    let s=String(v??'')
    if(/^[=+@\-\t\r]/.test(s))s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }).join(';')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='salidas-conectacomunidad.csv';a.click();URL.revokeObjectURL(url)
}
function formatoDinero(valor){return Number(valor||0).toLocaleString('es-BO',{minimumFractionDigits:2,maximumFractionDigits:2})}
</script>

<template>
  <div class="container resumen">
    <header class="resumen-cabecera">
      <div><h1>Resumen de administración</h1><p>Actividad real de la plataforma, procesos pendientes y próximos viajes.</p></div>
      <button class="btn btn-ghost" :disabled="cargando" @click="cargar">{{cargando?'Actualizando…':'Actualizar indicadores'}}</button>
    </header>
    <AlertaError :error="error"/>
    <div v-if="cargando&&!datos" class="resumen-espera">Consultando indicadores de la plataforma…</div>

    <template v-if="datos">
      <RouterLink v-if="indicadores.liquidaciones" to="/admin/liquidaciones" class="card" style="display:block;padding:20px;margin-bottom:20px;border-left:5px solid #ED7B5F;color:var(--color-ink)"><strong>Atención: {{indicadores.liquidaciones}} pagos pendientes a empresas</strong><p>Revisa las salidas finalizadas y sus QR bancarios.</p></RouterLink><section class="metricas" aria-label="Indicadores generales">
        <div class="metrica"><span>Empresas activas</span><strong>{{indicadores.empresas??0}}</strong><small>Operadores registrados</small></div>
        <div class="metrica"><span>Reservas</span><strong>{{indicadores.reservas??0}}</strong><small>Registros acumulados</small></div>
        <div class="metrica"><span>Pendientes</span><strong>{{totalPendientes}}</strong><small>Acciones que requieren atención</small></div>
        <div class="metrica"><span>Comisiones transferidas</span><strong><small>Bs</small> {{formatoDinero(indicadores.comisiones)}}</strong><small>Según liquidaciones registradas</small></div>
      </section>

      <div class="resumen-dos-columnas">
        <section class="card bloque">
          <div class="bloque-titulo"><h2>Reservas durante el último año</h2><p>Reservas registradas por mes</p></div>
          <div class="grafico-meses" role="img" :aria-label="'Gráfico de reservas por mes: '+meses.map(m=>m.etiqueta+' '+m.cantidad).join(', ')">
            <div v-for="m in meses" :key="m.clave" class="grafico-mes">
              <span class="grafico-cantidad">{{m.cantidad}}</span>
              <div class="grafico-carril"><div class="grafico-barra" :style="{height:(m.cantidad?Math.max(7,m.cantidad/maxMes*100):2)+'%'}"></div></div>
              <span class="grafico-etiqueta">{{m.etiqueta}}</span>
            </div>
          </div>
          <p v-if="!meses.some(m=>m.cantidad)" class="grafico-nota">Aún no existen reservas para el período.</p>
        </section>

        <section class="card bloque">
          <div class="bloque-titulo"><h2>Atención pendiente</h2><p>Prioriza las acciones administrativas</p></div>
          <div v-if="!totalPendientes" class="mini-vacio"><strong>Todo al día</strong><p>No hay acciones pendientes en estas categorías.</p></div>
          <RouterLink v-for="a in pendientes" :key="a.clave" :to="a.url" class="grafico-pendiente">
            <div class="grafico-pendiente__cabecera"><span>{{a.titulo}}</span><strong>{{a.cantidad}}</strong></div>
            <div class="grafico-pendiente__pista"><span :style="{width:(a.cantidad/maxPendientes*100)+'%'}"></span></div>
          </RouterLink>
        </section>
      </div>

      <div class="resumen-dos-columnas resumen-inferior">
        <section class="card bloque">
          <div class="bloque-titulo"><h2>Próximas salidas</h2><p>Viajes programados durante los próximos 60 días</p></div>
          <div class="resumen-filtros">
            <label for="filtrar-fecha">Filtrar fecha <input id="filtrar-fecha" v-model="fecha" type="date"/></label>
            <button class="btn btn-ghost" @click="fecha=''">Todas las fechas</button>
            <button class="btn btn-primary" @click="exportar">Exportar CSV</button>
          </div>
          <div v-if="!viajes.length" class="mini-vacio"><strong>No hay salidas programadas</strong><p>Las salidas futuras aparecerán aquí cuando estén registradas.</p></div>
          <div v-else class="resumen-lista">
            <div v-for="v in viajes" :key="v.id_salida" class="resumen-item"><div><strong>{{String(v.fecha).slice(0,10)}} · {{v.hora_salida||'Por definir'}}</strong><span>{{v.paquete}}</span></div><small>{{v.empresa}}</small></div>
          </div>
        </section>
        <section class="card bloque">
          <div class="bloque-titulo"><h2>Últimas revisiones</h2><p>Estado reciente de aprobación de paquetes</p></div>
          <div v-if="!datos.historial?.length" class="mini-vacio"><strong>Sin revisiones todavía</strong><p>Las decisiones sobre paquetes aparecerán aquí.</p></div>
          <div v-else class="resumen-lista">
            <div v-for="(h,i) in datos.historial" :key="i" class="resumen-item"><div><strong>{{h.referencia}}</strong><span>{{h.responsable||'Sin responsable'}} · {{new Date(h.fecha).toLocaleDateString('es-BO')}}</span></div><small>{{h.estado}}</small></div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.resumen{padding-block:38px 80px}
.resumen-cabecera{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:28px}
.resumen-cabecera p{margin:8px 0 0;color:var(--color-ink-soft)}
.resumen-espera,.mini-vacio{padding:28px;border-radius:12px;background:var(--role-tint);color:var(--color-ink-soft)}
.mini-vacio strong{color:var(--color-ink)}.mini-vacio p{margin:6px 0 0}
.metricas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.metrica{background:var(--color-surface);border:1px solid var(--color-line);border-radius:14px;padding:21px;display:flex;flex-direction:column;min-height:135px}
.metrica>span{font-size:.85rem;font-weight:700;color:var(--color-ink-soft)}.metrica strong{font-size:clamp(1.5rem,2vw,2rem);line-height:1.25;letter-spacing:-.035em;color:var(--color-ink);margin:12px 0 3px;white-space:nowrap}
.metrica strong small{font-size:.8rem;letter-spacing:0}.metrica>small{font-size:.76rem;color:var(--color-ink-soft);margin-top:auto}
.resumen-dos-columnas{display:grid;grid-template-columns:1.35fr 1fr;gap:20px;margin-top:22px}
.resumen-inferior{grid-template-columns:1.2fr 1fr}
.bloque{padding:clamp(19px,2.2vw,27px);min-width:0}.bloque-titulo{margin-bottom:24px}
.bloque-titulo h2{font-size:1.28rem!important;margin:0 0 6px}.bloque-titulo p{color:var(--color-ink-soft);font-size:.86rem;margin:0}
.grafico-meses{height:260px;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:8px;align-items:end;padding-top:16px}
.grafico-mes{height:100%;display:flex;align-items:center;flex-direction:column;justify-content:end;min-width:0;gap:8px}
.grafico-cantidad{font-size:.72rem;font-weight:750;color:var(--color-ink)}.grafico-carril{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center}
.grafico-barra{height:2%;max-width:36px;width:100%;background:linear-gradient(0deg,#9f7fb9,#e06487);border-radius:6px 6px 0 0;transition:height .45s cubic-bezier(.16,1,.3,1)}
.grafico-etiqueta{font-size:.66rem;color:var(--color-ink-soft);font-weight:700;white-space:nowrap}
.grafico-nota{font-size:.85rem;color:var(--color-ink-soft);margin-top:22px}
.grafico-pendiente{display:block;text-decoration:none;color:var(--color-ink);margin:19px 0}
.grafico-pendiente__cabecera{display:flex;justify-content:space-between;gap:10px;font-size:.88rem;margin-bottom:8px}
.grafico-pendiente__cabecera strong{font-variant-numeric:tabular-nums}
.grafico-pendiente__pista{height:9px;border-radius:9px;background:var(--role-tint);overflow:hidden}
.grafico-pendiente__pista span{display:block;height:100%;background:#e06487;border-radius:9px;transition:width .5s}
.grafico-pendiente:hover .grafico-pendiente__pista span{background:#ed7b5f}
.resumen-filtros{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:20px}
.resumen-filtros label{display:flex;flex-direction:column;gap:7px;font-size:.79rem;font-weight:700}
.resumen-filtros input{padding:9px 12px;border:1px solid var(--color-line);border-radius:8px}
.resumen-filtros .btn{font-size:.8rem}
.resumen-lista{max-height:330px;overflow:auto}.resumen-item{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--color-line)}
.resumen-item:last-child{border-bottom:0}.resumen-item>div{min-width:0}.resumen-item strong{display:block;font-size:.86rem}
.resumen-item span,.resumen-item small{display:block;color:var(--color-ink-soft);font-size:.79rem;margin-top:4px;overflow-wrap:anywhere}
@media(max-width:1060px){.metricas{grid-template-columns:repeat(2,minmax(0,1fr))}.resumen-dos-columnas{grid-template-columns:1fr}}
@media(max-width:540px){.metricas{gap:10px}.metrica{padding:15px}.metrica strong{white-space:normal;font-size:1.45rem}.grafico-meses{gap:3px;height:210px}.grafico-etiqueta{font-size:.56rem}.bloque{padding:18px}}
@media(prefers-reduced-motion:reduce){.grafico-barra,.grafico-pendiente__pista span{transition:none}}
</style>