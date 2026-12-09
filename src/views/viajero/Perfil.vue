<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { usuarios } from '../../api/organizacion'
import EmpresaFicha from '../../components/EmpresaFicha.vue'
import AlertaError from '../../components/AlertaError.vue'

const auth = useAuthStore()
const form = reactive({
  nombres: auth.usuario.nombres,
  apellidos: auth.usuario.apellidos,
  telefono: auth.usuario.telefono || '',
  password: '',
})
const error = ref(null)
const guardado = ref(false)
const enviando = ref(false)

async function guardar() {
  enviando.value = true
  error.value = null
  guardado.value = false
  try {
    const datos = { nombres: form.nombres, apellidos: form.apellidos, telefono: form.telefono }
    if (form.password) datos.password = form.password
    await usuarios.editar(auth.usuario.id_usuario, datos)
    await auth.refrescarPerfil()
    form.password = ''
    guardado.value = true
  } catch (e) {
    error.value = e
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="container perfil">
    <h1>Mi perfil</h1>
    <p class="perfil__rol">Cuenta <strong>{{ auth.rol }}</strong> · {{ auth.usuario.correo }}</p>

    <AlertaError :error="error" />
    <p v-if="guardado" class="alert ok">Perfil actualizado.</p>

    <form class="card perfil__form" @submit.prevent="guardar">
      <div class="field-fila">
        <div class="field">
          <label for="nombres">Nombres</label>
          <input id="nombres" v-model="form.nombres" required />
        </div>
        <div class="field">
          <label for="apellidos">Apellidos</label>
          <input id="apellidos" v-model="form.apellidos" required />
        </div>
      </div>
      <div class="field">
        <label for="telefono">Teléfono</label>
        <input id="telefono" v-model="form.telefono" />
      </div>
      <div class="field">
        <label for="password">Nueva contraseña (opcional)</label>
        <input id="password" v-model="form.password" type="password" minlength="8" maxlength="100" />
      </div>
      <button type="submit" class="btn btn-primary" :disabled="enviando">
        {{ enviando ? 'Guardando…' : 'Guardar cambios' }}
      </button>
    </form>
    <EmpresaFicha v-if="auth.esEmpresa && auth.usuario?.id_empresa" :id="auth.usuario.id_empresa"/>
  </div>
</template>

<style scoped>
.perfil { padding: 40px 0 64px; max-width: 640px; }
.perfil__rol { color: var(--color-ink-soft); margin-bottom: 28px; }
.perfil__form { padding: 28px; }
.field-fila { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
</style>
