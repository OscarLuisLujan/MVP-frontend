<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import AlertaError from '../../components/AlertaError.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const form = reactive({ correo: '', password: '' })
const error = ref(null)
const enviando = ref(false)
const mostrarPassword=ref(false)

async function enviar() {
  enviando.value = true
  error.value = null
  try {
    await auth.iniciarSesion(form.correo, form.password)
    router.push(auth.esSuperadmin?'/admin':auth.esEmpresa?'/empresa/paquetes':route.query.redirect || '/')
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
      <h1>Ingresar</h1>
      <p v-if="route.query.expirada" class="alert warn">Tu sesión expiró. Vuelve a ingresar.</p>
      <AlertaError :error="error" />

      <form @submit.prevent="enviar">
        <div class="field">
          <label for="correo">Correo electrónico</label>
          <input id="correo" v-model="form.correo" type="email" required autocomplete="email" />
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" v-model="form.password"  :type="mostrarPassword?'text':'password'" required autocomplete="current-password" /><button type="button" class="btn btn-ghost" :aria-pressed="mostrarPassword" @click="mostrarPassword=!mostrarPassword">{{mostrarPassword?'Ocultar contraseña':'Ver contraseña'}}</button>
        </div>
        <button type="submit" class="btn btn-primary" :disabled="enviando" style="width:100%; justify-content:center;">
          {{ enviando ? 'Ingresando…' : 'Ingresar' }}
        </button>
      </form>

      <p class="panel-auth__pie">
        ¿No tienes cuenta? <RouterLink :to="{ name: 'registro' }">Regístrate como viajero</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.contenedor-auth { display: flex; justify-content: center; padding: 64px 24px; }
.panel-auth { width: 100%; max-width: 420px; padding: 36px; }
.panel-auth h1 { margin-bottom: 20px; font-size: 1.8rem; }
.panel-auth__pie { margin-top: 18px; font-size: 0.92rem; color: var(--color-ink-soft); text-align: center; }
</style>
