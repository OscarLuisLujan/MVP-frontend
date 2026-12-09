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
const mostrarPassword = ref(false)

async function enviar() {
  enviando.value = true
  error.value = null
  try {
    await auth.iniciarSesion(form.correo, form.password)
    await router.push(auth.esSuperadmin ? '/admin' : auth.esEmpresa ? '/empresa/paquetes' : route.query.redirect || '/')
  } catch (e) {
    error.value = e
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="acceso-pagina">
    <div class="container acceso-layout">
      <section class="acceso-invitacion" aria-label="Bienvenida a ConectaComunidad">
        <div class="acceso-motivo" aria-hidden="true"><span class="acceso-orbita"></span><span class="acceso-montanas"></span><span class="acceso-camino"></span></div>
        <div class="acceso-relato">
          <p class="acceso-sello">Turismo comunitario · Bolivia</p>
          <h2>Tu próximo viaje <em>empieza aquí.</em></h2>
          <p>Descubre destinos, guarda tus reservas y conecta con experiencias locales desde un solo lugar.</p>
        </div>
      </section>
      <section class="acceso-contenido">
        <div class="acceso-encabezado">
          <RouterLink to="/" class="acceso-volver"><span aria-hidden="true">←</span> Volver a explorar</RouterLink>
          <h1>¡Qué bueno verte de nuevo!</h1>
          <p>Ingresa con tu cuenta para continuar tu experiencia.</p>
        </div>
        <div class="card panel-auth">
          <p v-if="route.query.expirada" class="alert warn">Tu sesión expiró. Vuelve a ingresar.</p>
          <AlertaError :error="error" />
          <form @submit.prevent="enviar">
            <div class="field">
              <label for="correo">Correo electrónico</label>
              <input id="correo" v-model.trim="form.correo" type="email" placeholder="nombre@correo.com" required autocomplete="email" />
            </div>
            <div class="field">
              <label for="password">Contraseña</label>
              <div class="acceso-password">
                <input id="password" v-model="form.password" :type="mostrarPassword ? 'text' : 'password'" placeholder="Escribe tu contraseña" required autocomplete="current-password" />
                <button type="button" class="acceso-ojo" :aria-label="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'" :aria-pressed="mostrarPassword" :title="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="mostrarPassword = !mostrarPassword">
                  <svg v-if="!mostrarPassword" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.7-6 9.5-6 9.5 6 9.5 6-3.7 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3 21 21M9.5 6.4c.8-.25 1.6-.4 2.5-.4 5.8 0 9.5 6 9.5 6a15 15 0 0 1-3.1 3.5M6 8.1C3.8 9.6 2.5 12 2.5 12s3.7 6 9.5 6c1.35 0 2.6-.3 3.7-.8"/><path d="M10 10a2.8 2.8 0 0 0 4 4"/></svg>
                </button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary acceso-enviar" :disabled="enviando">
              {{ enviando ? 'Ingresando…' : 'Entrar a mi cuenta' }} <span aria-hidden="true">→</span>
            </button>
          </form>
          <p class="panel-auth__pie">¿Aún no tienes cuenta? <RouterLink :to="{ name:'registro' }">Crea tu cuenta de viajero</RouterLink></p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.acceso-pagina{padding:38px 0 72px;min-height:calc(100vh - 160px)}
.acceso-layout{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1fr);gap:clamp(32px,6vw,95px);align-items:center;max-width:1200px}
.acceso-invitacion{min-height:555px;border-radius:26px;overflow:hidden;position:relative;background:linear-gradient(150deg,#373768 0%,#765889 44%,#e06487 74%,#ed9a70 100%);color:white;display:flex;align-items:flex-end;padding:clamp(30px,4vw,54px);isolation:isolate}
.acceso-invitacion::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 77% 18%,#ffddacbf,transparent 30%);z-index:-1}
.acceso-motivo{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.acceso-orbita{position:absolute;width:250px;height:250px;border-radius:50%;background:linear-gradient(160deg,#ffca9e,#f38f7d);top:12%;right:-7%;box-shadow:0 0 65px #f7c2a14f}
.acceso-montanas{position:absolute;width:125%;height:41%;left:-12%;top:34%;background:#302b59;clip-path:polygon(0 88%,17% 48%,28% 70%,47% 11%,62% 56%,75% 31%,100% 95%,100% 100%,0 100%);opacity:.86}
.acceso-camino{position:absolute;width:140%;height:40%;left:-14%;top:53%;border-radius:50%;border-top:7px solid #f9dddb;transform:rotate(-13deg);opacity:.8}
.acceso-relato{position:relative;z-index:2}
.acceso-sello{font-size:.78rem!important;letter-spacing:.1em;text-transform:uppercase;font-weight:750;color:#fff!important}
.acceso-relato h2{font-size:clamp(2.35rem,3.7vw,3.45rem)!important;line-height:1.12!important;color:white!important;margin:14px 0 22px;max-width:12ch}
.acceso-relato em{font-family:"Fraunces",Georgia,serif;font-weight:550;color:#ffe5c5;font-style:italic}
.acceso-relato>p:last-child{color:#f7edf5!important;font-size:1rem;max-width:33ch}
.acceso-encabezado{margin-bottom:27px}
.acceso-encabezado h1{margin:22px 0 10px;max-width:18ch}
.acceso-encabezado p{color:var(--color-ink-soft);margin:0}
.acceso-volver{display:inline-flex;align-items:center;gap:9px;font-size:.85rem;font-weight:700;color:var(--color-carmin-deep);text-decoration:none}
.panel-auth{padding:clamp(22px,3vw,34px);max-width:515px}
.panel-auth form{display:grid;gap:18px}
.panel-auth .field{margin:0;gap:8px}
.panel-auth .field input{width:100%;min-height:52px;padding:12px 15px}
.acceso-password{position:relative}
.acceso-password input{padding-right:56px!important}
.acceso-ojo{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:43px;height:43px;display:grid;place-items:center;border:0;background:transparent;color:var(--color-ink-soft);border-radius:10px;cursor:pointer}
.acceso-ojo:hover{background:var(--role-tint);color:var(--color-carmin)}
.acceso-enviar{width:100%;min-height:53px;justify-content:center;gap:16px;margin-top:5px}
.panel-auth__pie{margin:26px 0 0;font-size:.89rem;color:var(--color-ink-soft);text-align:center}
.panel-auth__pie a{font-weight:750}
@media(min-width:801px) and (prefers-reduced-motion:no-preference){.acceso-invitacion{animation:acceso-aparece .7s cubic-bezier(.16,1,.3,1) both}@keyframes acceso-aparece{from{opacity:.75;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}.acceso-orbita{animation:orbita-lenta 13s ease-in-out infinite alternate}@keyframes orbita-lenta{to{transform:translate(-23px,16px)}}}
@media(max-width:800px){.acceso-layout{grid-template-columns:1fr;gap:28px}.acceso-invitacion{min-height:225px;padding:27px}.acceso-relato h2{font-size:2rem!important;max-width:18ch}.acceso-relato>p:last-child{display:none}.acceso-montanas{top:17%}.acceso-pagina{padding-top:18px}.panel-auth{max-width:none}}
@media(max-width:480px){.acceso-invitacion{min-height:185px}.acceso-relato h2{font-size:1.7rem!important}.acceso-sello{font-size:.68rem!important}}
</style>