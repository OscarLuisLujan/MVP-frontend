<script setup>
import { idioma, cambiarIdioma, t as traducir } from './i18n/index.js'
const t = s => traducir(s, auth.esEmpresa || auth.esSuperadmin ? 'es' : idioma.value)
import {ref,onMounted,watch,computed} from 'vue'
import {soporte} from './api/catalogos'
import {urlArchivo} from './api/http'
import { RouterView, RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const logo=ref('/branding/conectacomunidad.webp')
const contactos=ref([])
const contactosFooter=computed(()=>['telefono','correo','whatsapp','direccion','horario','redes'].map(t=>contactos.value.find(x=>x.tipo===t)).filter(Boolean))
function enlaceContacto(c){
  const valor=String(c.valor||'').trim()
  if(c.tipo==='correo'&&valor.includes('@')&&!valor.includes(' '))return 'mailto:'+valor
  if(c.tipo==='telefono'&&valor.replace(/[^0-9]/g,'').length>=5)return 'tel:'+valor.replace(/[^+0-9]/g,'')
  if(c.tipo==='whatsapp'&&valor.replace(/[^0-9]/g,'').length>=7)return 'https://wa.me/'+valor.replace(/[^0-9]/g,'')
  if(c.tipo==='redes'&&valor.startsWith('https://'))return valor
  return null
}
const menuAbierto=ref(false)
const tema=ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
function cambiarTema(){
  const siguiente=tema.value==='dark'?'light':'dark'
  const aplicar=()=>{
    tema.value=siguiente
    document.documentElement.dataset.theme=siguiente
    try{localStorage.setItem('conectacomunidad-tema',siguiente)}catch{}
  }
  const reduceMovimiento=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if(document.startViewTransition && !reduceMovimiento){
    document.startViewTransition(aplicar)
  }else{
    aplicar()
  }
}
watch(()=>route.fullPath,()=>{menuAbierto.value=false})
watch([idioma,()=>auth.esEmpresa,()=>auth.esSuperadmin],()=>{document.documentElement.lang=auth.esEmpresa||auth.esSuperadmin?'es':idioma.value},{immediate:true})
async function cargarMarca(){
  try{
    const d=await soporte.listarActivos()
    const activos=Array.isArray(d)?d:Array.isArray(d.items)?d.items:[]
    contactos.value=activos.filter(x=>x.activo!==false&&x.valor&&x.valor!=='pendiente')
    const imagen=contactos.value.find(x=>x.tipo==='logo_portal')
    logo.value=imagen?urlArchivo(imagen.valor):'/branding/conectacomunidad.webp'
  }catch{
    logo.value='/branding/conectacomunidad.webp'
    contactos.value=[]
  }
}
onMounted(cargarMarca)

function salir() {
  auth.cerrarSesion()
  router.push({ name: 'inicio' })
}
</script>

<template>
  <div class="app-shell" :data-role="auth.autenticado ? auth.rol : 'publico'" :data-theme="tema" @marca-actualizada="cargarMarca">
    <header class="site-header">
      <div class="container site-header__inner">
        <RouterLink :to="auth.esSuperadmin?'/admin':auth.esEmpresa?'/empresa':'/'" class="marca">
          <img :src="logo" class="marca-imagen" alt="ConectaComunidad · Turismo comunitario Bolivia" />
          <small v-if="auth.esSuperadmin||auth.esEmpresa" class="marca-rol">{{auth.esSuperadmin?'Administración':'Panel de empresa'}}</small>
        </RouterLink>

        <button class="menu-toggle" type="button" :aria-expanded="menuAbierto" aria-controls="navegacion-global" :aria-label="menuAbierto ? t('Cerrar menú') : t('Abrir menú')" @click="menuAbierto=!menuAbierto"><svg v-if="!menuAbierto" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg v-else viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
        <nav id="navegacion-global" class="nav-principal" :class="{'nav-principal--abierta':menuAbierto}" :aria-label="t('Navegación principal')">
          <RouterLink v-if="!auth.esEmpresa&&!auth.esSuperadmin" to="/" class="nav-link">{{ t("Explorar destinos") }}</RouterLink>
          <RouterLink to="/soporte" class="nav-link">{{ t("Soporte") }}</RouterLink>

          <template v-if="auth.autenticado">
            <RouterLink v-if="auth.esViajero" to="/reservas" class="nav-link">{{ t("Mis reservas") }}</RouterLink>
            <RouterLink v-if="auth.esEmpresa" to="/empresa" class="nav-link">Mi empresa</RouterLink>
            <RouterLink v-if="auth.esSuperadmin" to="/admin" class="nav-link">Administración</RouterLink>
            <RouterLink to="/mi-cuenta" class="nav-link nav-link--cuenta">{{ auth.usuario.nombres }}</RouterLink>
            <button class="btn btn-quiet" @click="salir">{{ t("Salir") }}</button>
          </template>
          <template v-else>
            <RouterLink to="/ingresar" class="nav-link">{{ t("Ingresar") }}</RouterLink>
            <RouterLink to="/registro" class="btn btn-primary btn-nav">{{ t("Crear cuenta") }}</RouterLink>
          </template>
        </nav>
        <label v-if="!auth.esEmpresa&&!auth.esSuperadmin" class="idioma-control"><select :value="idioma" aria-label="Idioma / Language / Aru" @change="cambiarIdioma($event.target.value)"><option value="es">Español</option><option value="en">English</option><option value="ay">Aymar aru</option></select></label>
        <button class="tema-switch" type="button" :aria-pressed="tema==='dark'" :aria-label="tema==='dark' ? 'Activar tema claro' : 'Activar tema oscuro'" :title="tema==='dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'" @click="cambiarTema">
          <span class="tema-switch__sol" aria-hidden="true"></span><span class="tema-switch__luna" aria-hidden="true"></span>
        </button>
      </div>
    </header>

    <main :class="{'panel-lateral':route.meta.requiereRol&&(auth.esEmpresa||auth.esSuperadmin)}">
      <div v-if="route.meta.requiereRol && auth.autenticado" class="workspace-nav" :class="auth.rol">
        <div class="container workspace-inner">
          <strong>{{ auth.esEmpresa ? 'Panel de empresa' : auth.esSuperadmin ? 'Administración' : t('Área del viajero') }}</strong>
          <nav aria-label="Menú del panel">
            <template v-if="auth.esEmpresa"><RouterLink to="/empresa">Resumen financiero</RouterLink><RouterLink to="/empresa/paquetes">Mis paquetes</RouterLink><RouterLink to="/empresa/reservas">Reservas recibidas</RouterLink></template>
            <template v-else-if="auth.esSuperadmin"><RouterLink to="/admin">Resumen</RouterLink><RouterLink to="/admin/empresas">Empresas</RouterLink><RouterLink to="/admin/paquetes-pendientes">Aprobaciones</RouterLink><RouterLink to="/admin/reservas">Reservas</RouterLink><RouterLink to="/admin/pagos">Pagos</RouterLink><RouterLink to="/admin/liquidaciones">Pagos a empresas</RouterLink><RouterLink to="/admin/catalogos">Ubicaciones y actividades</RouterLink><RouterLink to="/admin/soporte">Configurar ConectaComunidad</RouterLink><RouterLink to="/admin/usuarios">Usuarios</RouterLink></template>
            <template v-else><RouterLink to="/">{{ t("Explorar destinos") }}</RouterLink><RouterLink to="/reservas">{{ t("Mis viajes") }}</RouterLink></template>
            <RouterLink to="/mi-cuenta">{{ t("Mi perfil") }}</RouterLink>
          </nav>
        </div>
      </div>
      <div class="contenido-panel"><RouterView v-slot="{Component,route:pagina}"><Transition :name="auth.esViajero ? 'viajero-pagina' : ''" :css="auth.esViajero" mode="out-in"><component :is="Component" :key="pagina.path" @marca-actualizada="cargarMarca"/></Transition></RouterView></div>
    </main>

    <footer class="site-footer">
      <div class="container footer-grid">
        <section class="footer-marca">
          <RouterLink to="/" class="footer-logo"><img :src="logo" alt="ConectaComunidad · Turismo comunitario Bolivia" loading="lazy"/></RouterLink>
          <p>{{ t("Experiencias, paisajes y comunidades que conectan.") }}</p>
          <span class="footer-bolivia">{{ t("Descubre Bolivia a tu manera.") }}</span>
        </section>
        <nav class="footer-navegacion" aria-label="Enlaces de pie de página">
          <h2>{{ t("Explora") }}</h2>
          <RouterLink to="/">{{ t("Explorar destinos") }}</RouterLink>
          <RouterLink v-if="auth.esViajero" to="/reservas">{{ t("Mis reservas") }}</RouterLink>
          <RouterLink v-if="auth.esEmpresa" to="/empresa">Mi empresa</RouterLink>
          <RouterLink v-if="auth.esSuperadmin" to="/admin">Administración</RouterLink>
          <RouterLink to="/soporte">{{ t("Ayuda y soporte") }}</RouterLink>
        </nav>
        <section class="footer-contacto">
          <h2>{{ t("Estamos para ayudarte") }}</h2>
          <p v-if="!contactosFooter.length">{{ t("Consulta los canales de atención en nuestra página de soporte.") }}</p>
          <div v-for="c in contactosFooter" :key="c.id_contacto || c.tipo" class="footer-contacto__dato">
            <svg v-if="c.tipo==='telefono'||c.tipo==='whatsapp'" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2.5 2.5A16 16 0 0 1 6.5 10L9 8Z"/></svg>
            <svg v-else-if="c.tipo==='correo'" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>
            <svg v-else-if="c.tipo==='horario'" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg>
            <svg v-else viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.5 7-12A7 7 0 0 0 5 9c0 5.5 7 12 7 12Z"/><circle cx="12" cy="9" r="2.2"/></svg>
            <a v-if="enlaceContacto(c)" :href="enlaceContacto(c)" :target="c.tipo==='whatsapp'||c.tipo==='redes'?'_blank':undefined" :rel="c.tipo==='whatsapp'||c.tipo==='redes'?'noopener noreferrer':undefined">{{c.valor}}</a>
            <span v-else>{{c.valor}}</span>
          </div>
        </section>
      </div>
      <div class="container footer-inferior"><span>ConectaComunidad · {{new Date().getFullYear()}}</span><span>{{ t("Turismo comunitario en Bolivia") }}</span></div>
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

<style>
/* Refinamiento de navegación turística, sin alterar el workspace de administración. */
.menu-toggle{display:none}.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header{border-top:0;background:rgba(255,255,255,.96);box-shadow:0 6px 24px rgba(25,49,60,.045);z-index:30}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header__inner{min-height:88px;gap:36px}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .marca{font-family:"DM Sans",sans-serif;font-size:1.24rem;font-weight:800;letter-spacing:-.035em;gap:12px;white-space:nowrap}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .marca svg{width:42px;height:42px;flex-shrink:0}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal{flex-wrap:nowrap;gap:6px;margin-left:auto}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-link{color:#28465a;font-size:.92rem;font-weight:650;border-radius:10px;padding:12px 15px;position:relative;transition:background-color .2s,color .2s}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-link:hover{background:#f0f5f7;color:#a43626}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-link.router-link-exact-active{background:#f8ede6;color:#a43626}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .btn-nav{padding:12px 20px;background:#ac3d2a;border:0;box-shadow:0 4px 12px rgba(172,61,42,.12);white-space:nowrap}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .btn-nav:hover{background:#8a2d20;box-shadow:0 9px 19px rgba(172,61,42,.16)}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-footer{background:#193348;padding-block:55px}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-footer strong{font-family:"DM Sans",sans-serif;font-size:1.08rem}
.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-footer p{color:#d6e3ea}
@media(min-width:721px){.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header{position:sticky}}
@media(max-width:980px){.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header__inner{gap:16px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-link{padding:10px 8px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal{gap:2px}}
@media(max-width:800px){.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header{position:sticky}.app-shell:is([data-role="publico"],[data-role="viajero"]) .site-header__inner{min-height:72px;position:relative;flex-wrap:nowrap;padding-block:12px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .marca{font-size:1.06rem}.app-shell:is([data-role="publico"],[data-role="viajero"]) .marca svg{width:35px;height:35px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .menu-toggle{display:grid;place-items:center;min-width:44px;min-height:44px;margin-left:auto;border:1px solid #d8e2e8;background:#fff;border-radius:11px;color:#193348;cursor:pointer}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal{display:none;position:absolute;top:calc(100% - 1px);left:16px;right:16px;z-index:32;padding:16px;background:#fff;border:1px solid #dce5eb;border-radius:0 0 16px 16px;box-shadow:0 16px 26px rgba(23,45,60,.15);margin:0;flex-direction:column;align-items:stretch;gap:7px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal--abierta{display:flex}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-link{display:block;padding:13px 14px}.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal .btn{justify-content:center;min-height:47px}}
@media(prefers-reduced-motion:no-preference){.app-shell:is([data-role="publico"],[data-role="viajero"]) .nav-principal--abierta{animation:menu-apertura .22s cubic-bezier(.16,1,.3,1)}@keyframes menu-apertura{from{opacity:.65;transform:translateY(-7px)}to{opacity:1;transform:translateY(0)}}}
</style>
<style>
.app-shell[data-role][data-theme] .marca-comunidad{color:#a82e68}
.app-shell[data-role][data-theme="dark"] .marca-comunidad{color:#ff9bc4}
.app-shell[data-role][data-theme] .marca-rol{font-size:.72rem;letter-spacing:0;color:var(--color-ink-soft)}
.app-shell[data-role][data-theme] .site-header__inner{height:auto;min-height:80px}
.app-shell[data-role][data-theme] .workspace-inner a{font-size:.875rem;line-height:1.5}
.app-shell[data-role][data-theme] .workspace-inner strong{font-size:1rem}
@media(max-width:800px){.app-shell[data-role][data-theme] .marca{font-size:1rem;white-space:normal}.app-shell[data-role][data-theme] .site-header__inner{gap:8px;min-height:72px}}
</style>
<style>.idioma-control select{min-height:44px;border:1px solid var(--color-line);border-radius:9px;background:var(--color-surface);color:var(--color-ink);padding:5px;font-weight:700}</style>