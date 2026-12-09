<script setup>
import { reactive, ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import AlertaError from '../../components/AlertaError.vue'

const router = useRouter()
const auth = useAuthStore()

const form = reactive({ nombres: '', apellidos: '', correo: '', password: '', telefono: '' })
const error = ref(null)
const enviando = ref(false)

async function enviar() {
  enviando.value = true
  error.value = null
  try {
    const datos = { ...form }
    if (!datos.telefono) delete datos.telefono
    await auth.registrar(datos)
    router.push('/')
  } catch (e) {
    error.value = e
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="contenedor-auth container">
    <div class="card panel-auth">
      <h1>Crear cuenta</h1>
      <p class="panel-auth__nota">El registro público crea una cuenta de viajero.</p>
      <AlertaError :error="error" />

      <form @submit.prevent="enviar">
        <div class="field-fila">
          <div class="field">
            <label for="nombres">Nombres</label>
            <input id="nombres" v-model="form.nombres" required minlength="2" maxlength="100" />
          </div>
          <div class="field">
            <label for="apellidos">Apellidos</label>
            <input id="apellidos" v-model="form.apellidos" required minlength="2" maxlength="100" />
          </div>
        </div>
        <div class="field">
          <label for="correo">Correo electrónico</label>
          <input id="correo" v-model="form.correo" type="email" required />
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" v-model="form.password" type="password" required minlength="8" maxlength="100" />
          <small style="color: var(--color-ink-soft);">Entre 8 y 100 caracteres.</small>
        </div>
        <div class="field">
          <label for="telefono">Teléfono (opcional)</label>
          <input id="telefono" v-model="form.telefono" />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="enviando" style="width:100%; justify-content:center;">
          {{ enviando ? 'Creando cuenta…' : 'Crear cuenta' }}
        </button>
      </form>

      <p class="panel-auth__pie">
        ¿Ya tienes cuenta? <RouterLink :to="{ name: 'login' }">Ingresa aquí</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.contenedor-auth { display: flex; justify-content: center; padding: 64px 24px; }
.panel-auth { width: 100%; max-width: 480px; padding: 36px; }
.panel-auth h1 { margin-bottom: 8px; font-size: 1.8rem; }
.panel-auth__nota { color: var(--color-ink-soft); margin-bottom: 20px; }
.panel-auth__pie { margin-top: 18px; font-size: 0.92rem; color: var(--color-ink-soft); text-align: center; }
.field-fila { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
</style>
