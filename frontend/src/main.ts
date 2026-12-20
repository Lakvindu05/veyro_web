import { createPinia } from 'pinia'
import { ViteSSG } from 'vite-ssg'

import { trackPageView } from './analytics'
import App from './App.vue'
import { routes } from './router/routes'

import '@fontsource-variable/manrope'
import './style.css'

export const createApp = ViteSSG(App, {
  routes,
  // Pages live at the site root; only built assets sit under /assets/
  base: '/',
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 120 }
    // Changing filters on the shop page shouldn't jump back to the top
    if (to.path === from.path) return false
    return { top: 0 }
  },
}, ({ app, router, initialState }) => {
  // Data fetched while pre-rendering travels to the browser in the page's initial state
  const pinia = createPinia()
  app.use(pinia)
  if (import.meta.env.SSR) initialState.pinia = pinia.state.value
  else if (initialState.pinia) pinia.state.value = initialState.pinia

  if (import.meta.env.SSR) return

  // Count each page once; ignore hash and query changes on the same page
  router.afterEach((to, from, failure) => {
    if (failure || (from.matched.length && to.path === from.path)) return
    trackPageView(to)
  })
})
