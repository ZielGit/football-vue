import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ability } from '@/app/ability'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    /** Habilidad CASL requerida: [acción, sujeto]. */
    can?: [action: string, subject: string]
    nav?: { title: string; icon: string; group: 'football' | 'admin' }
  }
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      { path: '', name: 'home', redirect: () => ({ name: 'competitions' }) },
      {
        path: 'competitions',
        name: 'competitions',
        component: () => import('@/views/CompetitionsView.vue'),
        meta: {
          can: ['view', 'competitions'],
          nav: { title: 'Competiciones', icon: 'mdi-trophy', group: 'football' },
        },
      },
      {
        path: 'competitions/:id(\\d+)',
        name: 'competition',
        component: () => import('@/views/CompetitionDetailView.vue'),
        meta: { can: ['view', 'competitions'] },
      },
      {
        path: 'teams',
        name: 'teams',
        component: () => import('@/views/TeamsView.vue'),
        meta: {
          can: ['view', 'teams'],
          nav: { title: 'Equipos', icon: 'mdi-shield-half-full', group: 'football' },
        },
      },
      {
        path: 'teams/:id(\\d+)',
        name: 'team',
        component: () => import('@/views/TeamDetailView.vue'),
        meta: { can: ['view', 'teams'] },
      },
      {
        path: 'players',
        name: 'players',
        component: () => import('@/views/PlayersView.vue'),
        meta: {
          can: ['view', 'players'],
          nav: { title: 'Jugadores', icon: 'mdi-account-group', group: 'football' },
        },
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/views/UsersView.vue'),
        meta: {
          can: ['manage', 'users'],
          nav: { title: 'Usuarios', icon: 'mdi-account-cog', group: 'admin' },
        },
      },
      {
        path: 'roles',
        name: 'roles',
        component: () => import('@/views/RolesView.vue'),
        meta: {
          can: ['manage', 'roles'],
          nav: { title: 'Roles y permisos', icon: 'mdi-shield-key', group: 'admin' },
        },
      },
      {
        path: 'forbidden',
        name: 'forbidden',
        component: () => import('@/views/ForbiddenView.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { public: true },
  },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.restore()

  if (to.meta.public) {
    if (to.name === 'login' && auth.isAuthenticated) return { name: 'home' }
    return true
  }

  if (!auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  const required = to.meta.can
  if (required && !ability.can(required[0], required[1])) return { name: 'forbidden' }

  return true
})

export default router
