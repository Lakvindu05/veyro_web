import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('../pages/HomeView.vue') },
  { path: '/shop', name: 'shop', component: () => import('../pages/ShopView.vue') },
  // Pre-rendered when the bench is reachable at build time; otherwise served as the app shell
  { path: '/shop/:category', name: 'category', component: () => import('../pages/ShopView.vue') },
  { path: '/products/:slug', name: 'product', component: () => import('../pages/ProductView.vue') },
  { path: '/cart', name: 'cart', component: () => import('../pages/CartView.vue') },
  { path: '/checkout', name: 'checkout', component: () => import('../pages/CheckoutView.vue') },
  {
    // Koko and Mintpay send customers back here: ?order=&token= (and &cancelled=1 if they gave up)
    path: '/checkout/complete',
    name: 'checkout-complete',
    component: () => import('../pages/CheckoutCompleteView.vue'),
  },
  { path: '/about', name: 'about', component: () => import('../pages/AboutView.vue') },
  { path: '/contact', name: 'contact', component: () => import('../pages/ContactView.vue') },
  { path: '/delivery-returns', name: 'delivery-returns', component: () => import('../pages/DeliveryReturnsView.vue') },
  { path: '/privacy', name: 'privacy', component: () => import('../pages/PrivacyView.vue') },
  // Only reached by in-app links: unknown URLs are a 404 from Frappe
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../pages/NotFoundView.vue') },
]
