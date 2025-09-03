import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { installToast } from './plugins/toast'
import { installSentry } from './plugins/sentry'
import Reveal from './directives/reveal'
import Parallax from './directives/parallax'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(installToast)
app.use(installSentry)

app.directive('reveal', Reveal)
app.directive('parallax', Parallax)
app.mount('#app')

// expose app to allow toast from non-component modules
window.__app__ = app

// Sentry after router is available
installSentry(app, router)
