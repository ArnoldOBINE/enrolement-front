import * as Sentry from '@sentry/vue'
import { browserTracingIntegration } from '@sentry/vue'

export function installSentry(app, router) {
  const dsn = import.meta?.env?.VITE_SENTRY_DSN || process.env.VUE_APP_SENTRY_DSN
  if (!dsn) return

  // Use the router parameter directly for routing instrumentation
  const routingInstrumentation = routerInstance => {
    // Custom routing instrumentation for Vue Router
    routerInstance.beforeEach((to, from, next) => {
      Sentry.addBreadcrumb({
        category: 'navigation',
        message: `Route change from ${from.path} to ${to.path}`,
        level: 'info'
      })
      next()
    })
  }

  // Initialize Sentry with the router
  Sentry.init({
    app,
    dsn,
    integrations: [
      browserTracingIntegration({
        routingInstrumentation
      })
    ],
    tracesSampleRate: 1.0
  })

  // Apply routing instrumentation to the provided router
  if (router) {
    routingInstrumentation(router)
  }
}
