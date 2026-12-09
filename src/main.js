import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import '@coreui/coreui/dist/css/coreui.min.css'
import './styles/tokens.css'
import './styles/theme-motion.css'
import './styles/brand-v2.css'
import './styles/layout-identity.css'
import './styles/home-experience.css'
import './styles/form-polish.css'

// Evita el destello del tema incorrecto antes de montar Vue.
try {
  const elegido = localStorage.getItem('conectacomunidad-tema')
  document.documentElement.dataset.theme = elegido === 'dark' || elegido === 'light'
    ? elegido
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
} catch {
  document.documentElement.dataset.theme = 'light'
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
