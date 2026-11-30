import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { abilitiesPlugin } from '@casl/vue'

import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'

import { setUnauthorizedHandler } from './api/http'
import { useAuthStore } from './stores/auth'
import { useNotificationsStore } from './stores/notifications'
import { ability } from './app/ability.ts'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia).use(router).use(vuetify)
// CASL: habilita $can(...) en plantillas y useAbility() en componentes.
app.use(abilitiesPlugin, ability, { useGlobalProperties: true })

// Sesión vencida (401 en cualquier llamada): limpiar, avisar con claridad y volver al login.
setUnauthorizedHandler(() => {
  const auth = useAuthStore()
  if (!auth.isAuthenticated) return
  auth.clear()
  useNotificationsStore().warning('Tu sesión venció. Inicia sesión nuevamente.')
  void router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
})

app.mount('#app')
