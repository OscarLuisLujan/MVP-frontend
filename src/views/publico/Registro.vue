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
const mostrarPassword = ref(false)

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
  <div class="registro-fondo">
    <div class="container registro-layout">
      <aside class="registro-invitacion">
        <span class="registro-franja" aria-hidden="true"></span>
        <h2>El viaje es mejor <em>cuando conectamos.</em></h2>
        <p>Un perfil, muchos destinos. Crea tu cuenta de viajero y descubre experiencias locales en Bolivia.</p>
        <div class="registro-detalles"><span>Explora destinos</span><span>Organiza tus reservas</span><span>Vive nuevas experiencias</span></div>
      </aside>
      <section class="registro-contenido">
        <RouterLink to="/" class="registro-volver">← Volver a explorar</RouterLink>
        <h1>Crea tu cuenta</h1>
        <p class="registro-intro">Estás a un paso de tu próxima experiencia.</p>
        <div class="card panel-auth">
          <AlertaError :error="error"/>
          <form @submit.prevent="enviar">
            <div class="field-fila">
              <div class="field"><label for="nombres">Nombres</label><input id="nombres" v-model.trim="form.nombres" autocomplete="given-name" required minlength="2" maxlength="100" placeholder="Tus nombres"/></div>
              <div class="field"><label for="apellidos">Apellidos</label><input id="apellidos" v-model.trim="form.apellidos" autocomplete="family-name" required minlength="2" maxlength="100" placeholder="Tus apellidos"/></div>
            </div>
            <div class="field"><label for="correo">Correo electrónico</label><input id="correo" v-model.trim="form.correo" type="email" autocomplete="email" required placeholder="nombre@correo.com"/></div>
            <div class="field">
              <label for="password">Contraseña</label>
              <div class="registro-password">
                <input id="password" v-model="form.password" :type="mostrarPassword?'text':'password'" required minlength="8" maxlength="100" autocomplete="new-password" placeholder="Mínimo 8 caracteres"/>
                <button class="registro-ojo" type="button" :aria-label="mostrarPassword?'Ocultar contraseña':'Mostrar contraseña'" :aria-pressed="mostrarPassword" @click="mostrarPassword=!mostrarPassword">
                  <svg v-if="!mostrarPassword" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                  <svg v-else viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3 21 21M7 8c1.5-1.2 3.2-2 5-2 6 0 10 6 10 6a14 14 0 0 1-3.6 3.9M4.5 9.5C3 10.9 2 12 2 12s4 6 10 6c1.2 0 2.4-.2 3.5-.7"/></svg>
                </button>
              </div>
              <small>Utiliza entre 8 y 100 caracteres.</small>
            </div>
            <div class="field"><label for="telefono">Teléfono (opcional)</label><input id="telefono" v-model.trim="form.telefono" type="tel" autocomplete="tel" placeholder="Tu número de contacto"/></div>
            <button type="submit" class="btn btn-primary registro-enviar" :disabled="enviando">{{enviando?'Creando cuenta…':'Crear mi cuenta'}} <span aria-hidden="true">→</span></button>
          </form>
          <p class="panel-auth__pie">¿Ya tienes una cuenta? <RouterLink :to="{ name:'login' }">Ingresar</RouterLink></p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.registro-fondo{background:linear-gradient(120deg,var(--role-tint),var(--color-bg) 58%);padding:48px 0 80px}
.registro-layout{max-width:1200px;display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(35px,6vw,90px);align-items:center}
.registro-invitacion{padding:45px 15px 45px 25px;align-self:stretch;display:flex;flex-direction:column;justify-content:center}
.registro-franja{display:block;width:75px;height:6px;background:#E06487;border-radius:6px;margin-bottom:29px}
.registro-invitacion h2{font-family:"Outfit",sans-serif!important;font-size:clamp(2.3rem,3.3vw,3.6rem)!important;line-height:1.12;margin-bottom:21px}
.registro-invitacion em{font-family:"Fraunces",Georgia,serif;font-style:italic;color:#b34d78}
.registro-invitacion p{color:var(--color-ink-soft);max-width:31ch;font-size:1.05rem}
.registro-detalles{display:flex;flex-wrap:wrap;gap:9px;margin-top:25px}.registro-detalles span{border:1px solid var(--color-line);background:var(--color-surface);border-radius:50px;padding:8px 12px;font-size:.76rem;font-weight:700}
.registro-contenido>h1{margin:22px 0 7px}.registro-volver{font-size:.84rem;text-decoration:none;font-weight:750}.registro-intro{color:var(--color-ink-soft);margin:0 0 24px}
.panel-auth{padding:clamp(22px,3vw,35px);max-width:650px}
.panel-auth form{display:grid;gap:15px}.panel-auth .field{margin:0;gap:7px}.panel-auth input{width:100%;min-height:51px}.panel-auth small{font-size:.75rem;color:var(--color-ink-soft)}
.field-fila{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
.registro-password{position:relative}.registro-password input{padding-right:55px!important}
.registro-ojo{position:absolute;top:50%;right:5px;transform:translateY(-50%);display:grid;place-items:center;width:44px;height:44px;border:0;background:transparent;border-radius:10px;color:var(--color-ink-soft);cursor:pointer}
.registro-ojo:hover{background:var(--role-tint);color:var(--color-carmin)}
.registro-enviar{width:100%;min-height:52px;margin-top:8px}.panel-auth__pie{text-align:center;color:var(--color-ink-soft);margin:21px 0 0;font-size:.86rem}
@media(max-width:800px){.registro-layout{grid-template-columns:1fr;gap:16px}.registro-invitacion{padding:10px 0}.registro-invitacion h2{font-size:2.1rem!important;max-width:22ch}.registro-detalles{display:none}.registro-fondo{padding:27px 0 65px}}
@media(max-width:540px){.field-fila{grid-template-columns:1fr}.registro-invitacion h2{font-size:1.8rem!important}.panel-auth{padding:20px}}
</style>