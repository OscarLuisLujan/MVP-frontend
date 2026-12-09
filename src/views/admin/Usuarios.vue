<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { usuarios as usuariosApi } from '../../api/organizacion'
import AlertaError from '../../components/AlertaError.vue'

const lista = ref([])
const cargando = ref(true)
const error = ref(null)
const mensaje = ref(null)
const filtros = reactive({ q: '', rol: '', estado: '' })
const nuevaPassword = ref({})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const params = {}
    if (filtros.q) params.q = filtros.q
    if (filtros.rol) params.rol = filtros.rol
    if (filtros.estado) params.estado = filtros.estado
    const datos = await usuariosApi.listar(params)
    lista.value = datos.items ?? datos
  } catch (e) {
    error.value = e
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)
watch(() => [filtros.rol, filtros.estado], cargar)

async function cambiarEstado(id, estado) {
  error.value = null
  mensaje.value = null
  try {
    await usuariosApi.cambiarEstado(id, estado)
    mensaje.value = 'Estado actualizado.'
    cargar()
  } catch (e) {
    error.value = e
  }
}

async function restablecer(id) {
  const nueva = nuevaPassword.value[id]
  if (!nueva) return
  error.value = null
  mensaje.value = null
  try {
    await usuariosApi.restablecerPassword(id, nueva)
    mensaje.value = 'Contraseña restablecida.'
    nuevaPassword.value[id] = ''
  } catch (e) {
    error.value = e
  }
}
</script>

<template>
  <div class="container admin-usuarios">
    <h1>Usuarios</h1>

    <div class="admin-usuarios__filtros">
      <input v-model="filtros.q" aria-label="Buscar usuarios por nombre o correo" placeholder="Buscar por nombre o correo" @keyup.enter="cargar" />
      <select v-model="filtros.rol">
        <option value="">Todos los roles</option>
        <option value="viajero">Viajero</option>
        <option value="empresa">Empresa</option>
        <option value="superadmin">Superadmin</option>
      </select>
      <select v-model="filtros.estado">
        <option value="">Todos los estados</option>
        <option value="activo">Activo</option>
        <option value="bloqueado">Bloqueado</option>
      </select>
      <button class="btn btn-ghost" @click="cargar">Buscar</button>
    </div>

    <AlertaError :error="error" />
    <p v-if="mensaje" class="alert ok">{{ mensaje }}</p>
    <p v-if="cargando">Cargando…</p>

    <table v-else class="tabla">
      <thead><tr><th>N.º</th><th>Referencia</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
      <tbody>
        <tr v-for="(u,i) in lista" :key="u.id_usuario">
<td>{{ i+1}}</td><td>USR-{{String(u.id_usuario).padStart(6,'0')}}</td>
          <td>{{ u.nombres }} {{ u.apellidos }}</td>
          <td>{{ u.correo }}</td>
          <td><span class="badge">{{ u.rol }}</span></td>
          <td><span class="badge" :class="u.estado === 'activo' ? 'ok' : 'danger'">{{ u.estado }}</span></td>
          <td class="tabla__acciones">
            <button
              class="btn btn-quiet"
              @click="cambiarEstado(u.id_usuario, u.estado === 'activo' ? 'bloqueado' : 'activo')"
            >
              {{ u.estado === 'activo' ? 'Bloquear' : 'Activar' }}
            </button>
            <input v-model="nuevaPassword[u.id_usuario]" type="password" placeholder="Nueva contraseña" minlength="8" />
            <button class="btn btn-quiet" @click="restablecer(u.id_usuario)">Restablecer</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.admin-usuarios { padding: 40px 0 64px; }
.admin-usuarios__filtros { display: flex; gap: 10px; margin: 16px 0 20px; flex-wrap: wrap; }
.admin-usuarios__filtros input, .admin-usuarios__filtros select { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 8px 10px; }
.tabla { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-line); border-radius: var(--radius-m); overflow: hidden; }
.tabla th, .tabla td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--color-line); }
.tabla__acciones { display: flex; gap: 8px; align-items: center; }
.tabla__acciones input { border: 1px solid var(--color-line); border-radius: var(--radius-s); padding: 6px 8px; width: 150px; }
</style>
