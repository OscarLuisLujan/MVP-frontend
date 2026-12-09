<script setup>
import http from '../../api/http'
import { ref, reactive, onMounted, watch } from 'vue'
import { empresas as empresasApi } from '../../api/organizacion'
import EmpresaFicha from '../../components/EmpresaFicha.vue'
import AlertaError from '../../components/AlertaError.vue'

const lista = ref([])
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ q: '', estado: '' })
const mostrarCrear = ref(false)
const empresaEditada = ref(null)

const nuevaEmpresa = reactive({
  nombre_comercial: '', nit: '', correo: '', telefono: '', descripcion:'', direccion:'', sitio_web:'',
  admin: { nombres: '', apellidos: '', correo: '', password: '', telefono: '' },
})
const logo=ref(null)
const redes=reactive({facebook:'',instagram:'',tiktok:'',youtube:''})
const creando = ref(false)

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = {}
    if (filtros.q) params.q = filtros.q
    if (filtros.estado) params.estado = filtros.estado
    lista.value = await empresasApi.listar(params)
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)
watch(() => filtros.estado, cargar)

async function verificar(id, valor) {
  error.value = null
  try {
    await empresasApi.verificar(id, valor)
    cargar()
  } catch (e) { error.value = e }
}

async function cambiarEstado(id, estado) {
  error.value = null
  try {
    await empresasApi.cambiarEstado(id, estado)
    cargar()
  } catch (e) { error.value = e }
}

async function crearEmpresa() {
  creando.value = true
  error.value = null
  mensaje.value = null
  try {
    const datos = {...nuevaEmpresa, admin:{...nuevaEmpresa.admin}}
    datos.redes_sociales=Object.fromEntries(Object.entries(redes).filter(([,v])=>v));if(logo.value){const fd=new FormData();fd.append('imagen',logo.value);datos.logotipo=(await http.post('/empresas/imagen',fd)).data.valor}
    if (!datos.correo) delete datos.correo
    if (!datos.sitio_web) delete datos.sitio_web
    await empresasApi.crear(datos)
    mensaje.value = 'Empresa creada.'
    mostrarCrear.value = false
    cargar()
  } catch (e) {
    error.value = e
  } finally {
    creando.value = false
  }
}
</script>

<template>
  <div class="container admin-empresas">
    <div class="admin-empresas__cabecera">
      <h1>Empresas</h1>
      <button class="btn btn-primary" @click="mostrarCrear = !mostrarCrear">
        {{ mostrarCrear ? 'Cancelar' : 'Crear empresa' }}
      </button>
    </div>

    <form v-if="mostrarCrear" class="card formulario-empresa" @submit.prevent="crearEmpresa">
      <h2>Nueva empresa</h2>
      <div class="formulario-empresa__fila">
        <div class="field"><label>Nombre comercial</label><input v-model="nuevaEmpresa.nombre_comercial" required /></div>
        <div class="field"><label>NIT (opcional)</label><input v-model="nuevaEmpresa.nit" /></div>
        <div class="field"><label>Correo de la empresa (opcional)</label><input v-model="nuevaEmpresa.correo" type="email" /></div>
        <div class="field"><label>Teléfono</label><input v-model="nuevaEmpresa.telefono" /></div>
      </div>
      <div class="field"><label>Descripción</label><textarea v-model="nuevaEmpresa.descripcion" maxlength="2000"/></div><div class="field"><label>Dirección</label><input v-model="nuevaEmpresa.direccion" maxlength="255"/></div><div class="field"><label>Sitio web</label><input v-model="nuevaEmpresa.sitio_web" type="url" maxlength="150"/></div><div class="field"><label>Logotipo (opcional)</label><input type="file" accept="image/png,image/jpeg,image/webp" @change="logo=$event.target.files[0]"/></div><div v-for="(v,k) in redes" :key="k" class="field"><label>{{k}} (opcional)</label><input v-model="redes[k]" type="url"/></div><h3>Usuario administrador</h3>
      <div class="formulario-empresa__fila">
        <div class="field"><label>Nombres</label><input v-model="nuevaEmpresa.admin.nombres" required /></div>
        <div class="field"><label>Apellidos</label><input v-model="nuevaEmpresa.admin.apellidos" required /></div>
        <div class="field"><label>Correo</label><input v-model="nuevaEmpresa.admin.correo" type="email" required /></div>
        <div class="field"><label>Contraseña</label><input v-model="nuevaEmpresa.admin.password" type="password" minlength="8" required /></div>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="creando">{{ creando ? 'Creando…' : 'Crear empresa' }}</button>
    </form>

    <div class="admin-empresas__filtros">
      <input v-model="filtros.q" placeholder="Buscar por nombre" @keyup.enter="cargar" />
      <select v-model="filtros.estado">
        <option value="">Todos los estados</option>
        <option value="activa">Activa</option>
        <option value="suspendida">Suspendida</option>
        <option value="inactiva">Inactiva</option>
      </select>
      <button class="btn btn-ghost" @click="cargar">Buscar</button>
    </div>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>

    <table v-else class="tabla">
      <thead><tr><th>N.º</th><th>Referencia</th><th>Nombre</th><th>Estado</th><th>Verificada</th><th></th></tr></thead>
      <tbody>
        <tr v-for="(e,i) in lista" :key="e.id_empresa">
<td>{{ i+1}}</td><td>EMP-{{String(e.id_empresa).padStart(6,'0')}}</td>
          <td>{{ e.nombre_comercial }}</td>
          <td><span class="badge">{{ e.estado }}</span></td>
          <td><span class="badge" :class="e.verificada ? 'ok' : 'warn'">{{ e.verificada ? 'Sí' : 'No' }}</span></td>
          <td class="tabla__acciones"><button class="btn btn-ghost" @click="empresaEditada=e.id_empresa">Editar perfil</button>
            <button class="btn btn-quiet" @click="verificar(e.id_empresa, !e.verificada)">
              {{ e.verificada ? 'Quitar verificación' : 'Verificar' }}
            </button>
            <button v-if="e.estado === 'activa'" class="btn btn-quiet" @click="cambiarEstado(e.id_empresa, 'suspendida')">Suspender</button>
            <button v-else class="btn btn-quiet" @click="cambiarEstado(e.id_empresa, 'activa')">Reactivar</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="empresaEditada"><button class="btn btn-ghost" @click="empresaEditada=null;cargar()">Cerrar edición</button><EmpresaFicha :id="empresaEditada"/></div>
  </div>
</template>

<style scoped>
.admin-empresas { padding: 40px 0 64px; }
.admin-empresas__cabecera { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.formulario-empresa { padding: 24px; margin-bottom: 24px; }
.formulario-empresa h2, .formulario-empresa h3 { font-size: 1.05rem; margin: 0 0 14px; }
.formulario-empresa h3 { margin-top: 10px; }
.formulario-empresa__fila { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.admin-empresas__filtros { display: flex; gap: 10px; margin-bottom: 20px; }
.admin-empresas__filtros input, .admin-empresas__filtros select { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.tabla__acciones { display: flex; gap: 8px; }
</style>
