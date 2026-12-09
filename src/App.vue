<script setup>
import {ref,onMounted} from 'vue'
import {soporte} from './api/catalogos'
import {urlArchivo} from './api/http'
import { RouterView, RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const logo=ref('')
async function cargarMarca(){try{const d=await soporte.listarActivos();logo.value=(d.items??d).find(x=>x.tipo==='logo_portal'&&x.valor!=='pendiente')?.valor||''}catch{logo.value=''}}
onMounted(cargarMarca)

function salir() {
  auth.cerrarSesion()
  router.push({ name: 'inicio' })
}
</script>

<template>
  <div class="app-shell" :data-role="auth.autenticado ? auth.rol : 'publico'" @marca-actualizada="cargarMarca">
    <header class="site-header">
      <div class="container site-header__inner">
        <RouterLink :to="auth.esSuperadmin?'/admin':auth.esEmpresa?'/empresa/paquetes':'/'" class="marca">
          <img v-if="logo" :src="urlArchivo(logo)" class="marca-logo" alt=""/><svg v-else width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect width="38" height="38" rx="10" fill="#203B50"/><circle cx="27" cy="10" r="4" fill="#F5A64A"/><path d="M5 28L16 12L23 22L27 17L34 28Z" fill="#FFF8EC"/><path d="M5 31H33" stroke="#E46D4E" stroke-width="2"/></svg>
          <span>ConectaComunidad<small v-if="auth.esSuperadmin||auth.esEmpresa" class="marca-rol">{{auth.esSuperadmin?'Administración de plataforma':'Gestión de operador turístico'}}</small></span>
        </RouterLink>

        <nav class="nav-principal" aria-label="Navegación principal">
          <RouterLink v-if="!auth.esEmpresa&&!auth.esSuperadmin" to="/" class="nav-link">Explorar destinos</RouterLink>
          <RouterLink to="/soporte" class="nav-link">Soporte</RouterLink>

          <template v-if="auth.autenticado">
            <RouterLink v-if="auth.esViajero" to="/reservas" class="nav-link">Mis reservas</RouterLink>
            <RouterLink v-if="auth.esEmpresa" to="/empresa/paquetes" class="nav-link">Mi empresa</RouterLink>
            <RouterLink v-if="auth.esSuperadmin" to="/admin" class="nav-link">Administración</RouterLink>
            <RouterLink to="/mi-cuenta" class="nav-link nav-link--cuenta">{{ auth.usuario.nombres }}</RouterLink>
            <button class="btn btn-quiet" @click="salir">Salir</button>
          </template>
          <template v-else>
            <RouterLink to="/ingresar" class="nav-link">Ingresar</RouterLink>
            <RouterLink to="/registro" class="btn btn-primary btn-nav">Crear cuenta</RouterLink>
          </template>
        </nav>
      </div>
    </header>

    <main :class="{'panel-lateral':route.meta.requiereRol&&(auth.esEmpresa||auth.esSuperadmin)}">
      <div v-if="route.meta.requiereRol && auth.autenticado" class="workspace-nav" :class="auth.rol">
        <div class="container workspace-inner">
          <strong>{{ auth.esEmpresa ? 'Panel de empresa' : auth.esSuperadmin ? 'Administración' : 'Área del viajero' }}</strong>
          <nav aria-label="Menú del panel">
            <template v-if="auth.esEmpresa"><RouterLink to="/empresa/paquetes">Mis paquetes</RouterLink><RouterLink to="/empresa/reservas">Reservas recibidas</RouterLink></template>
            <template v-else-if="auth.esSuperadmin"><RouterLink to="/admin">Resumen</RouterLink><RouterLink to="/admin/empresas">Empresas</RouterLink><RouterLink to="/admin/paquetes-pendientes">Aprobaciones</RouterLink><RouterLink to="/admin/reservas">Reservas</RouterLink><RouterLink to="/admin/pagos">Pagos</RouterLink><RouterLink to="/admin/liquidaciones">Pagos a empresas</RouterLink><RouterLink to="/admin/catalogos">Ubicaciones y actividades</RouterLink><RouterLink to="/admin/soporte">Configurar ConectaComunidad</RouterLink><RouterLink to="/admin/usuarios">Usuarios</RouterLink></template>
            <template v-else><RouterLink to="/">Explorar destinos</RouterLink><RouterLink to="/reservas">Mis viajes</RouterLink></template>
            <RouterLink to="/mi-cuenta">Mi perfil</RouterLink>
          </nav>
        </div>
      </div>
      <div class="contenido-panel"><RouterView v-slot="{Component,route:pagina}"><Transition :name="auth.esViajero ? 'viajero-pagina' : ''" :css="auth.esViajero" mode="out-in"><component :is="Component" :key="pagina.path" @marca-actualizada="cargarMarca"/></Transition></RouterView></div>
    </main>

    <footer class="site-footer">
      <div class="container site-footer__inner">
        <div><strong>ConectaComunidad</strong><p>Turismo comunitario en Bolivia.</p></div><div><strong>{{auth.esSuperadmin?'Administración':auth.esEmpresa?'Mi empresa':'Tu próximo viaje'}}</strong><p><RouterLink :to="auth.esSuperadmin?'/admin':auth.esEmpresa?'/empresa/paquetes':'/'">Volver al inicio</RouterLink></p></div>
        <RouterLink to="/soporte">Contacto y soporte</RouterLink>
      </div>
    </footer>
  </div>
</template>

<style>
.app-shell { min-height: 100vh; display: flex; flex-direction: column; }
main { flex: 1; }

.site-header {
  border-bottom: 1px solid var(--color-line);
  background: var(--color-surface);
  position: sticky;
  top: 0;
  z-index: 10;
}
.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 72px;
}

.marca {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.25rem;
  color: var(--color-ink);
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 10px;
}
.marca__linea {
  width: 22px;
  height: 3px;
  background: var(--color-carmin);
  border-radius: 2px;
}

.nav-principal {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}
.nav-link {
  color: var(--color-ink-soft);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
}
.nav-link.router-link-exact-active { color: var(--color-carmin-deep); }
.btn-nav { padding: 8px 16px; }

.site-footer {
  border-top: 1px solid var(--color-line);
  margin-top: 64px;
  padding: 28px 0;
  color: var(--color-ink-soft);
  font-size: 0.92rem;
}
.site-footer__inner { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.site-footer a { color: var(--color-ink-soft); }

@media (max-width: 720px) {
  .site-header__inner { height: auto; padding: 14px 24px; flex-wrap: wrap; }
  .nav-principal { gap: 14px; }
}
.workspace-nav { background: #e4eee5; border-bottom: 1px solid var(--color-line); }
.workspace-nav.empresa { background: #f1e5d1; }
.workspace-nav.superadmin { background: #243b40; color: #fff; }
.workspace-inner { padding-block: 14px; display: flex; align-items: baseline; gap: 24px; flex-wrap: wrap; }
.workspace-inner nav { display: flex; flex-wrap: wrap; gap: 8px 20px; }
.workspace-inner a { color: inherit; text-decoration: none; font-size: .92rem; padding-block: 5px; }
.workspace-inner a.router-link-exact-active { font-weight: 700; text-decoration: underline; text-underline-offset: 6px; }
.site-header { border-top:4px solid #FFB703; }
.workspace-nav { background:#D9F1E5; color:#163D35; }
.workspace-nav.empresa { background:#00647C; color:#fff; }
.workspace-nav.superadmin { background:#26395D; color:#fff; }
.workspace-inner strong { font-size:1rem; }
.workspace-inner nav { gap:6px 16px; }
.workspace-inner a { padding:8px 10px; border-radius:8px; }
.workspace-inner a.router-link-exact-active { background:#fff; color:#163D35; text-decoration:none; }
.site-footer { background:#163D35; color:#E2F0E8; }
.site-footer a { color:#FFDF80; }
@media(max-width:720px){.site-header {position:static;} .workspace-inner {gap:8px;} .workspace-inner nav {flex-wrap:nowrap;overflow-x:auto;width:100%;} .workspace-inner a {white-space:nowrap;} }
 .viajero-pagina-enter-active,.viajero-pagina-leave-active{transition:opacity .18s ease,transform .18s ease}.viajero-pagina-enter-from{opacity:0;transform:translateY(9px)}.viajero-pagina-leave-to{opacity:0;transform:translateY(-5px)}.btn{transition:background-color .15s ease,box-shadow .15s ease,transform .15s ease}.btn:active:not(:disabled){transform:scale(.98)}.card{transition:box-shadow .18s ease}.field input:focus,.field select:focus,.field textarea:focus{outline:2px solid var(--color-carmin);outline-offset:2px}@media(prefers-reduced-motion:reduce){.viajero-pagina-enter-active,.viajero-pagina-leave-active,.btn,.card{transition:none!important;transform:none!important}}
 .marca-logo{width:48px;height:48px;object-fit:contain}.marca-rol{display:block;font-size:.72rem;font-weight:500;letter-spacing:.01em}.app-shell[data-role=superadmin]{background:#eef1f7;--color-carmin:#344e80;--color-carmin-deep:#26395d}.app-shell[data-role=empresa]{background:#edf6f7;--color-carmin:#00647c;--color-carmin-deep:#00485a}.app-shell[data-role=superadmin] .site-header{border-top-color:#344e80}.app-shell[data-role=empresa] .site-header{border-top-color:#00a2a5}.app-shell[data-role=superadmin] .site-footer{background:#26395d}.app-shell[data-role=empresa] .site-footer{background:#00485a}.site-footer__inner{gap:32px}.site-footer p{margin:8px 0}.workspace-inner a:hover{background:#ffffff26}.app-shell[data-role=superadmin] .workspace-inner a.router-link-exact-active{color:#26395d}.app-shell[data-role=empresa] .workspace-inner a.router-link-exact-active{color:#00485a}
.panel-lateral{display:grid;grid-template-columns:235px minmax(0,1fr);align-items:start}.panel-lateral .workspace-nav{position:sticky;top:76px;min-height:calc(100vh - 76px);background:var(--role-nav,#26395d)}.panel-lateral .workspace-inner,.panel-lateral .workspace-inner nav{display:flex;flex-direction:column;align-items:stretch;width:100%;gap:8px}.panel-lateral .workspace-inner{padding:20px 12px}.contenido-panel{min-width:0}.panel-lateral .contenido-panel>.container{padding-inline:24px}@media(max-width:850px){.panel-lateral{display:block}.panel-lateral .workspace-nav{position:static;min-height:0}.panel-lateral .workspace-inner nav{flex-direction:row;overflow-x:auto}.panel-lateral .workspace-inner a{white-space:nowrap}}
</style>
